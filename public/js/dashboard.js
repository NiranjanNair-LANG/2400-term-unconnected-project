// Dashboard demo data and interactions. Tasks stay in this browser only.
const sampleTasks = [
  { id: 1, title: 'Review lecture notes', description: 'Go over the notes from this week and highlight key ideas.', date: '', time: '', reminder: false, completed: false },
  { id: 2, title: 'Plan the project presentation', description: 'Outline the main sections and decide who will cover each part.', date: '', time: '', reminder: true, completed: false },
  { id: 3, title: 'Reply to study group', description: 'Confirm a time for our next check-in.', date: '', time: '', reminder: false, completed: true }
];
let tasks = sampleTasks.map((task) => ({ ...task }));
let activeFilter = 'all';
let editingId = null;

const taskList = document.querySelector('#task-list');
const taskForm = document.querySelector('#task-form');
const titleField = document.querySelector('#task-title');
const descriptionField = document.querySelector('#task-description');
const dateField = document.querySelector('#task-date');
const timeField = document.querySelector('#task-time');
const reminderField = document.querySelector('#task-reminder');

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

function renderTasks() {
  const visibleTasks = tasks.filter((task) => activeFilter === 'all' || (activeFilter === 'completed' ? task.completed : !task.completed));
  document.querySelector('#visible-count').textContent = `${visibleTasks.length} ${visibleTasks.length === 1 ? 'task' : 'tasks'}`;
  taskList.replaceChildren();
  if (!visibleTasks.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.textContent = activeFilter === 'completed' ? 'No completed tasks yet. Your progress will show here.' : 'Nothing here yet. Add a task to get started.';
    taskList.append(empty);
  }
  visibleTasks.forEach((task) => {
    const card = document.createElement('article');
    card.className = `task-card${task.completed ? ' completed' : ''}`;
    const top = document.createElement('div'); top.className = 'task-top';
    const complete = document.createElement('button'); complete.type = 'button'; complete.className = 'complete-toggle'; complete.setAttribute('aria-label', task.completed ? `Mark ${task.title} as pending` : `Complete ${task.title}`); complete.textContent = task.completed ? '✓' : '';
    complete.addEventListener('click', () => { task.completed = !task.completed; render(); });
    const info = document.createElement('div'); info.className = 'task-info';
    const heading = document.createElement('h4'); heading.className = 'task-title'; heading.textContent = task.title; info.append(heading);
    if (task.description) { const desc = document.createElement('p'); desc.className = 'task-description'; desc.textContent = task.description; info.append(desc); }
    const actions = document.createElement('div'); actions.className = 'task-actions';
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'icon-button'; edit.textContent = 'Edit'; edit.addEventListener('click', () => startEdit(task.id));
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'icon-button'; remove.textContent = 'Delete'; remove.addEventListener('click', () => { tasks = tasks.filter((item) => item.id !== task.id); if (editingId === task.id) resetForm(); render(); });
    actions.append(edit, remove); top.append(complete, info, actions); card.append(top);
    const meta = document.createElement('div'); meta.className = 'task-meta';
    const due = document.createElement('span'); due.className = 'task-badge'; due.textContent = `◷ ${readableDate(task.date, task.time)}`; meta.append(due);
    if (task.reminder) { const reminder = document.createElement('span'); reminder.className = 'task-badge reminder'; reminder.textContent = '✉ Email reminder'; meta.append(reminder); }
    card.append(meta); taskList.append(card);
  });
  updateStats();
}

function render() { renderTasks(); }
function resetForm() { editingId = null; taskForm.reset(); document.querySelector('#form-heading').textContent = 'Add a task'; document.querySelector('#save-task').innerHTML = 'Add task <span aria-hidden="true">＋</span>'; document.querySelector('#cancel-edit').classList.add('hidden'); }
function startEdit(id) {
  const task = tasks.find((item) => item.id === id); if (!task) return;
  editingId = id; titleField.value = task.title; descriptionField.value = task.description; dateField.value = task.date; timeField.value = task.time; reminderField.checked = task.reminder;
  document.querySelector('#form-heading').textContent = 'Edit task'; document.querySelector('#save-task').innerHTML = 'Save changes <span aria-hidden="true">✓</span>'; document.querySelector('#cancel-edit').classList.remove('hidden');
  document.querySelector('#task-form').scrollIntoView({ behavior: 'smooth', block: 'center' }); titleField.focus({ preventScroll: true });
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = titleField.value.trim(); if (!title) { titleField.focus(); return; }
  const updated = { id: editingId || Date.now(), title, description: descriptionField.value.trim(), date: dateField.value, time: timeField.value, reminder: reminderField.checked, completed: editingId ? tasks.find((task) => task.id === editingId).completed : false };
  if (editingId) tasks = tasks.map((task) => task.id === editingId ? updated : task); else tasks.unshift(updated);
  resetForm(); render();
});
document.querySelector('#cancel-edit').addEventListener('click', resetForm);
document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => { activeFilter = button.dataset.filter; document.querySelectorAll('[data-filter]').forEach((item) => item.classList.toggle('active', item === button)); renderTasks(); }));

document.querySelector('#breakdown-button').addEventListener('click', () => {
  const task = document.querySelector('#ai-task').value.trim(); const result = document.querySelector('#ai-result');
  if (!task) { result.textContent = 'Type a task above and I’ll show a sample breakdown.'; document.querySelector('#ai-task').focus(); return; }
  const steps = [`Gather what you need for: ${task}`, 'Break the work into a few focused parts', 'Choose the first small step and get started'];
  result.replaceChildren(); const intro = document.createElement('strong'); intro.textContent = 'A sample starting point:'; const list = document.createElement('ol');
  steps.forEach((step) => { const item = document.createElement('li'); item.textContent = step; list.append(item); }); result.append(intro, list);
});

const now = new Date();
document.querySelector('#today-label').textContent = now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
document.querySelector('#date-chip').textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
render();
