// Main application entry point for Mini Task Manager
import { initTheme } from './theme.js';
import { getTasks, saveTasks } from './storage.js';
import { renderTasks, updateDashboardStats } from './ui.js';

const PRIORITY_VALUE_MAP = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const STATUS_VALUE_MAP = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

let tasks = [];

function normalizeField(value, map, fallback) {
  if (typeof value !== 'string') {
    return fallback;
  }
  return map[value.trim().toLowerCase()] ?? fallback;
}

function refreshView() {
  renderTasks(tasks);
  updateDashboardStats(tasks);
}

function openAddTaskModal() {
  const taskModal = document.getElementById('taskModal');
  const taskForm = document.getElementById('taskForm');
  const taskIdInput = document.getElementById('taskId');
  const modalTitle = document.getElementById('modalTitle');
  const titleInput = document.getElementById('taskTitle');

  if (taskForm) {
    taskForm.reset();
  }
  if (taskIdInput) {
    taskIdInput.value = '';
  }
  if (modalTitle) {
    modalTitle.textContent = 'Add New Task';
  }
  if (taskModal) {
    taskModal.classList.remove('hidden');
  }
  if (titleInput && typeof titleInput.focus === 'function') {
    titleInput.focus();
  }
}

function closeTaskModal() {
  const taskModal = document.getElementById('taskModal');
  const taskForm = document.getElementById('taskForm');
  const taskIdInput = document.getElementById('taskId');

  if (taskModal) {
    taskModal.classList.add('hidden');
  }
  if (taskForm) {
    taskForm.reset();
  }
  if (taskIdInput) {
    taskIdInput.value = '';
  }
}

function handleTaskFormSubmit(event) {
  event.preventDefault();

  const titleInput = document.getElementById('taskTitle');
  const descriptionInput = document.getElementById('taskDescription');
  const prioritySelect = document.getElementById('taskPriority');
  const statusSelect = document.getElementById('taskStatus');
  const dueDateInput = document.getElementById('taskDueDate');

  const title = titleInput ? titleInput.value.trim() : '';
  if (!title) {
    if (titleInput) {
      titleInput.value = '';
      if (typeof titleInput.reportValidity === 'function') {
        titleInput.reportValidity();
      }
      if (typeof titleInput.focus === 'function') {
        titleInput.focus();
      }
    }
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    title,
    description: descriptionInput ? descriptionInput.value.trim() : '',
    priority: normalizeField(
      prioritySelect ? prioritySelect.value : '',
      PRIORITY_VALUE_MAP,
      'Medium'
    ),
    status: normalizeField(
      statusSelect ? statusSelect.value : '',
      STATUS_VALUE_MAP,
      'Pending'
    ),
    dueDate: dueDateInput ? dueDateInput.value : '',
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  saveTasks(tasks);
  refreshView();
  closeTaskModal();
}

function initApp() {
  initTheme();

  tasks = getTasks();
  refreshView();

  const openAddModalBtn = document.getElementById('openAddModalBtn');
  const closeTaskModalBtn = document.getElementById('closeTaskModalBtn');
  const taskModal = document.getElementById('taskModal');
  const taskForm = document.getElementById('taskForm');

  if (openAddModalBtn) {
    openAddModalBtn.addEventListener('click', openAddTaskModal);
  }

  if (closeTaskModalBtn) {
    closeTaskModalBtn.addEventListener('click', closeTaskModal);
  }

  if (taskModal) {
    taskModal.addEventListener('click', (event) => {
      if (event.target === taskModal) {
        closeTaskModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      taskModal &&
      !taskModal.classList.contains('hidden')
    ) {
      closeTaskModal();
    }
  });

  if (taskForm) {
    taskForm.addEventListener('submit', handleTaskFormSubmit);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
