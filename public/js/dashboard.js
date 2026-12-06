import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

let tasks = [];
let activeFilter = 'all';
let editingId = null;
let stopTasksListener = null;
let currentUser = null;

const taskList = document.querySelector('#task-list');
const taskForm = document.querySelector('#task-form');
const titleField = document.querySelector('#task-title');
const descriptionField = document.querySelector('#task-description');
const dateField = document.querySelector('#task-date');
const timeField = document.querySelector('#task-time');
const reminderField = document.querySelector('#task-reminder');
const operationMessage = document.querySelector('#task-operation-message');

function showOperationMessage(message, isError = false) {
  operationMessage.textContent = message;
  operationMessage.classList.toggle('error', isError);
}

function readableDate(dateString, timeString) {
  if (!dateString) return timeString ? `Due at ${timeString}` : 'No due date';
  const date = new Date(`${dateString}T00:00:00`);
  const dateText = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return timeString ? `${dateText} · ${timeString}` : dateText;
}

function updateStats() {
  const completed = tasks.filter((task) => task.completed).length;
  document.querySelector('#total-count').textContent = tasks.length;
  document.querySelector('#completed-count').textContent = completed;
  document.querySelector('#pending-count').textContent = tasks.length - completed;
}

function makeAction(label, callback) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'icon-button'; button.textContent = label;
  button.addEventListener('click', callback);
  return button;
}

function renderTasks() {
  const visibleTasks = tasks.filter((task) => activeFilter === 'all' || (activeFilter === 'completed' ? task.completed : !task.completed));
  document.querySelector('#visible-count').textContent = `${visibleTasks.length} ${visibleTasks.length === 1 ? 'task' : 'tasks'}`;
  taskList.replaceChildren();
  if (!visibleTasks.length) {
    const empty = document.createElement('div'); empty.className = 'empty-state';
    empty.textContent = activeFilter === 'completed' ? 'No completed tasks yet. Your progress will show here.' : 'Nothing here yet. Add a task to get started.';
    taskList.append(empty);
  }
  visibleTasks.forEach((task) => {
    const card = document.createElement('article'); card.className = `task-card${task.completed ? ' completed' : ''}`;
    const top = document.createElement('div'); top.className = 'task-top';
    const complete = document.createElement('button'); complete.type = 'button'; complete.className = 'complete-toggle';
    complete.setAttribute('aria-label', task.completed ? `Mark ${task.title} as pending` : `Complete ${task.title}`); complete.textContent = task.completed ? '✓' : '';
    complete.addEventListener('click', () => updateTask(task.id, { completed: !task.completed }));
    const info = document.createElement('div'); info.className = 'task-info';
    const heading = document.createElement('h4'); heading.className = 'task-title'; heading.textContent = task.title; info.append(heading);
    if (task.description) { const desc = document.createElement('p'); desc.className = 'task-description'; desc.textContent = task.description; info.append(desc); }
    const actions = document.createElement('div'); actions.className = 'task-actions';
    actions.append(makeAction('Edit', () => startEdit(task)), makeAction('Delete', () => removeTask(task.id)));
    top.append(complete, info, actions); card.append(top);
    const meta = document.createElement('div'); meta.className = 'task-meta';
    const due = document.createElement('span'); due.className = 'task-badge'; due.textContent = `◷ ${readableDate(task.dueDate, task.dueTime)}`; meta.append(due);
    if (task.reminder) { const reminder = document.createElement('span'); reminder.className = 'task-badge reminder'; reminder.textContent = task.reminderStatus === 'sent' ? '✉ Reminder sent' : '✉ Email reminder'; meta.append(reminder); }
    card.append(meta); taskList.append(card);
  });
  updateStats();
}

async function updateTask(taskId, changes) {
  if (!currentUser) return;
  try {
    await updateDoc(doc(db, 'users', currentUser.uid, 'tasks', taskId), { ...changes, updatedAt: serverTimestamp() });
    showOperationMessage('Task updated.');
  } catch (error) {
    console.error('Could not update task:', error);
    showOperationMessage('Could not update this task. Check your connection and try again.', true);
  }
}

async function removeTask(taskId) {
  if (!currentUser) return;
  try {
    await deleteDoc(doc(db, 'users', currentUser.uid, 'tasks', taskId));
    showOperationMessage('Task deleted.');
  } catch (error) {
    console.error('Could not delete task:', error);
    showOperationMessage('Could not delete this task. Check your connection and try again.', true);
  }
}

function resetForm() {
  editingId = null; taskForm.reset();
  document.querySelector('#form-heading').textContent = 'Add a task';
  document.querySelector('#save-task').innerHTML = 'Add task <span aria-hidden="true">＋</span>';
  document.querySelector('#cancel-edit').classList.add('hidden');
}

function startEdit(task) {
  editingId = task.id; titleField.value = task.title; descriptionField.value = task.description;
  dateField.value = task.dueDate; timeField.value = task.dueTime; reminderField.checked = task.reminder;
  document.querySelector('#form-heading').textContent = 'Edit task';
  document.querySelector('#save-task').innerHTML = 'Save changes <span aria-hidden="true">✓</span>';
  document.querySelector('#cancel-edit').classList.remove('hidden');
  taskForm.scrollIntoView({ behavior: 'smooth', block: 'center' }); titleField.focus({ preventScroll: true });
}

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  const title = titleField.value.trim();
  if (!title) { titleField.focus(); return; }
  const reminder = reminderField.checked;
  const taskData = {
    title,
    description: descriptionField.value.trim(),
    dueDate: dateField.value,
    dueTime: timeField.value,
    reminder,
    reminderStatus: reminder ? 'pending' : 'not_requested',
    completed: editingId ? Boolean(tasks.find((task) => task.id === editingId)?.completed) : false,
    updatedAt: serverTimestamp()
  };
  const saveButton = document.querySelector('#save-task'); saveButton.disabled = true;
  showOperationMessage('Saving task…');
  try {
    if (editingId) {
      await updateDoc(doc(db, 'users', currentUser.uid, 'tasks', editingId), taskData);
      showOperationMessage('Task updated.');
    } else {
      await addDoc(collection(db, 'users', currentUser.uid, 'tasks'), { ...taskData, createdAt: serverTimestamp() });
      showOperationMessage('Task added.');
    }
    resetForm();
  } catch (error) {
    console.error('Could not save task:', error);
    showOperationMessage('Could not save this task. Check your connection and try again.', true);
  } finally {
    saveButton.disabled = false;
  }
});

document.querySelector('#cancel-edit').addEventListener('click', resetForm);
document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach((item) => item.classList.toggle('active', item === button));
  renderTasks();
}));

document.querySelector('#breakdown-button').addEventListener('click', () => {
  const task = document.querySelector('#ai-task').value.trim(); const result = document.querySelector('#ai-result');
  if (!task) { result.textContent = 'Type a task above and I’ll show a sample breakdown.'; document.querySelector('#ai-task').focus(); return; }
  const steps = [`Gather what you need for: ${task}`, 'Break the work into a few focused parts', 'Choose the first small step and get started'];
  result.replaceChildren(); const intro = document.createElement('strong'); intro.textContent = 'A sample starting point:'; const list = document.createElement('ol');
  steps.forEach((step) => { const item = document.createElement('li'); item.textContent = step; list.append(item); }); result.append(intro, list);
});

document.querySelector('#logout-button').addEventListener('click', async () => {
  try { await signOut(auth); window.location.replace('index.html'); }
  catch (error) { console.error('Could not log out:', error); showOperationMessage('Could not log out. Please try again.', true); }
});

onAuthStateChanged(auth, (user) => {
  if (stopTasksListener) { stopTasksListener(); stopTasksListener = null; }
  if (!user) { window.location.replace('index.html'); return; }
  currentUser = user;
  const displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'there');
  document.querySelector('.greeting h1').firstChild.textContent = `Good morning, ${displayName} `;
  const profileName = document.querySelector('.sidebar-bottom strong');
  if (profileName) profileName.textContent = user.displayName || user.email;
  const now = new Date();
  document.querySelector('#today-label').textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  document.querySelector('#date-chip').textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const tasksQuery = query(collection(db, 'users', user.uid, 'tasks'), orderBy('createdAt', 'desc'));
  stopTasksListener = onSnapshot(tasksQuery, (snapshot) => {
    tasks = snapshot.docs.map((taskDoc) => ({ id: taskDoc.id, ...taskDoc.data() }));
    renderTasks(); document.body.hidden = false;
  }, (error) => {
    console.error('Could not load tasks:', error);
    showOperationMessage('Could not load your tasks. Check your connection or Firestore rules.', true);
    tasks = []; renderTasks(); document.body.hidden = false;
  });
});
