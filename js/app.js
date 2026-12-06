// Main application entry point for Mini Task Manager
import { initTheme } from './theme.js';
import { getTasks, saveTasks } from './storage.js';
import {
  renderTasks,
  updateDashboardStats,
  openTaskModal,
  closeTaskModal,
  openDeleteModal,
  closeDeleteModal,
} from './ui.js';

const PRIORITY_VALUE_MAP = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const STATUS_VALUE_MAP = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  'in progress': 'In Progress',
  completed: 'Completed',
};

const FILTER_PRIORITY_MAP = {
  all: 'All',
  ...PRIORITY_VALUE_MAP,
};

const FILTER_STATUS_MAP = {
  all: 'All',
  ...STATUS_VALUE_MAP,
};

let tasks = [];
let taskToDeleteId = null;
const filters = {
  search: '',
  status: 'All',
  priority: 'All',
};

function normalizeField(value, map, fallback) {
  if (typeof value !== 'string') {
    return fallback;
  }
  return map[value.trim().toLowerCase()] ?? fallback;
}

function hasActiveFilters() {
  return (
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All'
  );
}

function applyFiltersAndRender() {
  const searchQuery = filters.search.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const title = typeof task?.title === 'string' ? task.title.toLowerCase() : '';
    const matchesSearch = !searchQuery || title.includes(searchQuery);
    const matchesStatus =
      filters.status === 'All' || task?.status === filters.status;
    const matchesPriority =
      filters.priority === 'All' || task?.priority === filters.priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  renderTasks(filteredTasks, { hasActiveFilters: hasActiveFilters() });
  updateDashboardStats(tasks);
}

function resetFilters() {
  filters.search = '';
  filters.status = 'All';
  filters.priority = 'All';

  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const priorityFilter = document.getElementById('priorityFilter');

  if (searchInput) searchInput.value = '';
  if (statusFilter) statusFilter.value = 'All';
  if (priorityFilter) priorityFilter.value = 'All';

  applyFiltersAndRender();
}

function handleToggleComplete(taskId) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask) {
    return;
  }

  targetTask.status =
    targetTask.status === 'Completed' ? 'Pending' : 'Completed';
  saveTasks(tasks);
  applyFiltersAndRender();
}

function handleEditTask(taskId) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask) {
    return;
  }

  openTaskModal(targetTask);
}

function handleDeleteRequest(taskId) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask) {
    return;
  }

  taskToDeleteId = taskId;
  openDeleteModal();
}

function cancelDelete() {
  taskToDeleteId = null;
  closeDeleteModal();
}

function confirmDelete() {
  if (taskToDeleteId === null) {
    closeDeleteModal();
    return;
  }

  tasks = tasks.filter((task) => task.id !== taskToDeleteId);
  saveTasks(tasks);
  applyFiltersAndRender();
  cancelDelete();
}

function handleTaskListClick(event) {
  const target = event.target;
  if (!target || typeof target.closest !== 'function') {
    return;
  }

  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) {
    return;
  }

  const taskListContainer = document.getElementById('taskListContainer');
  if (
    taskListContainer &&
    typeof taskListContainer.contains === 'function' &&
    !taskListContainer.contains(actionBtn)
  ) {
    return;
  }

  const action = actionBtn.dataset?.action;
  const taskId = actionBtn.dataset?.id;
  if (!action || !taskId) {
    return;
  }

  const handlers = {
    'toggle-complete': handleToggleComplete,
    edit: handleEditTask,
    delete: handleDeleteRequest,
  };

  const handler = handlers[action];
  if (handler) {
    handler(taskId);
  }
}

function handleTaskFormSubmit(event) {
  event.preventDefault();

  const taskIdInput = document.getElementById('taskId');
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

  const taskData = {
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
  };

  const editingId = taskIdInput ? taskIdInput.value.trim() : '';
  if (editingId) {
    const existingIndex = tasks.findIndex((task) => task.id === editingId);
    if (existingIndex === -1) {
      closeTaskModal();
      return;
    }
    tasks[existingIndex] = {
      ...tasks[existingIndex],
      ...taskData,
      updatedAt: new Date().toISOString(),
    };
  } else {
    tasks.unshift({
      id: Date.now().toString(),
      ...taskData,
      createdAt: new Date().toISOString(),
    });
  }

  saveTasks(tasks);
  applyFiltersAndRender();
  closeTaskModal();
}

function bindBackdropClose(modalEl, onClose) {
  if (!modalEl) {
    return;
  }

  modalEl.addEventListener('click', (event) => {
    const target = event.target;
    const clickedInsideContent =
      target &&
      typeof target.closest === 'function' &&
      target.closest('[data-modal-content]');

    if (target === modalEl || !clickedInsideContent) {
      onClose();
    }
  });
}

function initApp() {
  initTheme();

  tasks = getTasks();
  applyFiltersAndRender();

  const openAddModalBtn = document.getElementById('openAddModalBtn');
  const closeTaskModalBtn = document.getElementById('closeTaskModalBtn');
  const taskModal = document.getElementById('taskModal');
  const taskForm = document.getElementById('taskForm');
  const taskListContainer = document.getElementById('taskListContainer');
  const deleteModal = document.getElementById('deleteModal');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const priorityFilter = document.getElementById('priorityFilter');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');

  if (openAddModalBtn) {
    openAddModalBtn.addEventListener('click', () => openTaskModal());
  }

  if (closeTaskModalBtn) {
    closeTaskModalBtn.addEventListener('click', closeTaskModal);
  }

  if (cancelDeleteBtn) {
    cancelDeleteBtn.addEventListener('click', cancelDelete);
  }

  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener('click', confirmDelete);
  }

  if (taskListContainer) {
    taskListContainer.addEventListener('click', handleTaskListClick);
  }

  if (taskForm) {
    taskForm.addEventListener('submit', handleTaskFormSubmit);
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      filters.search = searchInput.value;
      applyFiltersAndRender();
    });
  }

  if (statusFilter) {
    statusFilter.addEventListener('change', () => {
      filters.status = normalizeField(
        statusFilter.value,
        FILTER_STATUS_MAP,
        'All'
      );
      applyFiltersAndRender();
    });
  }

  if (priorityFilter) {
    priorityFilter.addEventListener('change', () => {
      filters.priority = normalizeField(
        priorityFilter.value,
        FILTER_PRIORITY_MAP,
        'All'
      );
      applyFiltersAndRender();
    });
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', resetFilters);
  }

  bindBackdropClose(taskModal, closeTaskModal);
  bindBackdropClose(deleteModal, cancelDelete);

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') {
      return;
    }

    if (deleteModal && !deleteModal.classList.contains('hidden')) {
      cancelDelete();
    } else if (taskModal && !taskModal.classList.contains('hidden')) {
      closeTaskModal();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
