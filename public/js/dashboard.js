import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { Client } from 'https://cdn.jsdelivr.net/npm/@gradio/client@2.9.0/dist/index.min.js';
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

let tasks = [];
let activeFilter = 'all';
let editingId = null;
let stopTasksListener = null;
let currentUser = null;
let generatedSteps = [];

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

function showGeneratedSteps(steps) {
  generatedSteps = steps;
  const list = document.querySelector('#generated-steps');
  list.replaceChildren();
  steps.forEach((step) => {
    const item = document.createElement('li');
    item.textContent = step;
    list.append(item);
  });
  list.classList.remove('hidden');
  document.querySelector('#add-generated-tasks').classList.remove('hidden');
  document.querySelector('#ai-result').textContent = 'Review these suggested steps, then add them to your task list.';
  document.querySelector('#ai-error').textContent = '';
}

document.querySelector('#breakdown-button').addEventListener('click', generateBreakdown);

async function generateBreakdown() {
  const input = document.querySelector('#ai-task');
  const task = input.value.trim();
  const button = document.querySelector('#breakdown-button');
  const error = document.querySelector('#ai-error');
  const result = document.querySelector('#ai-result');
  if (!task) {
    error.textContent = 'Enter a task you would like to break down.';
    input.focus();
    return;
  }
  error.textContent = '';
  document.querySelector('#generated-steps').classList.add('hidden');
  document.querySelector('#add-generated-tasks').classList.add('hidden');
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.textContent = 'Thinking…';
  result.textContent = 'Turning your big task into manageable steps…';

  try {
    const client = await Client.connect('BlinkDL/RWKV-Gradio-1');
    const response = await client.predict('/evaluate', {
      ctx: `User: Break this large task into 4 to 7 short, specific, actionable subtasks.\nReturn only a numbered list, one subtask per line. Do not add an introduction or explanation.\nTask: ${task}\n\nAssistant:`,
      token_count: 220,
      batch_size: 8,
      temperature: 0.7,
      top_p: 0.5,
      presencePenalty: 1,
      countPenalty: 0.1,
      penalty_decay: 0.99
    });
    const steps = parseGeneratedSteps(response.data?.[0]);
    if (!Array.isArray(steps) || steps.length < 2) throw new Error('The AI returned an unexpected response. Please try again.');
    showGeneratedSteps(steps);
  } catch (callError) {
    console.error('Could not generate task breakdown:', callError);
    const messages = {
      'ERR_NETWORK': 'Could not reach the Hugging Face Space. Check your connection and try again.'
    };
    error.textContent = messages[callError.code] || callError.message || 'Could not generate steps. Please try again.';
    result.textContent = 'No steps generated yet.';
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.innerHTML = 'Suggest steps <span aria-hidden="true">→</span>';
  }
}

function parseGeneratedSteps(output) {
  if (typeof output !== 'string') throw new Error('The AI returned an unexpected response. Please try again.');
  const steps = [...new Set(output.split(/\r?\n/)
    .map((line) => line.trim().replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim())
    .filter((line) => line.length >= 3 && line.length <= 200)
    .filter((line) => !/^(assistant|user|here are|subtasks?:?)\b/i.test(line)))].slice(0, 8);
  if (steps.length < 2) throw new Error('The AI did not return enough clear steps. Try rephrasing your task.');
  return steps;
}

document.querySelector('#add-generated-tasks').addEventListener('click', async () => {
  if (!currentUser || !generatedSteps.length) return;
  const button = document.querySelector('#add-generated-tasks');
  button.disabled = true;
  button.textContent = 'Adding steps…';
  try {
    await Promise.all(generatedSteps.map((title) => addDoc(
      collection(db, 'users', currentUser.uid, 'tasks'),
      {
        title: title.slice(0, 100), description: '', dueDate: '', dueTime: '',
        reminder: false, reminderStatus: 'not_requested', completed: false,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp()
      }
    )));
    generatedSteps = [];
    document.querySelector('#generated-steps').classList.add('hidden');
    document.querySelector('#add-generated-tasks').classList.add('hidden');
    document.querySelector('#ai-result').textContent = 'Steps added to your task list.';
  } catch (error) {
    console.error('Could not add generated tasks:', error);
    document.querySelector('#ai-error').textContent = 'Could not add the steps. Check your connection and try again.';
  } finally {
    button.disabled = false;
    button.textContent = 'Add steps to my tasks';
  }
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
