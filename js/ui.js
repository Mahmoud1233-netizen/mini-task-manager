const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const STATUS_LABELS = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  'in progress': 'In Progress',
  completed: 'Completed',
};

const PRIORITY_SELECT_VALUES = {
  low: 'low',
  medium: 'medium',
  high: 'high',
};

const STATUS_SELECT_VALUES = {
  pending: 'pending',
  'in-progress': 'in-progress',
  'in progress': 'in-progress',
  completed: 'completed',
};

const PRIORITY_BADGE_CLASSES = {
  Low: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20',
  High: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
};

const STATUS_BADGE_CLASSES = {
  Pending: 'bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-700/60 dark:text-slate-300 dark:ring-slate-500/30',
  'In Progress': 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-400/20',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
};

/**
 * Escapes special HTML characters to prevent XSS when building markup.
 * @param {unknown} value
 * @returns {string}
 */
function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Normalizes a label value against a known lookup map.
 * @param {string} value
 * @param {Record<string, string>} map
 * @param {string} fallback
 * @returns {string}
 */
function normalizeLabel(value, map, fallback) {
  if (typeof value !== 'string') {
    return fallback;
  }
  return map[value.trim().toLowerCase()] ?? fallback;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) for display without timezone drift.
 * @param {string} dueDate
 * @returns {string}
 */
function formatDueDate(dueDate) {
  if (!dueDate || typeof dueDate !== 'string') {
    return 'No due date';
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate.trim());
  if (!match) {
    return escapeHtml(dueDate);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return 'No due date';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Updates the dashboard stat counters based on the given tasks array.
 * @param {Array<Object>} tasks
 */
export function updateDashboardStats(tasks) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const totalCount = safeTasks.length;
  const inProgressCount = safeTasks.filter(
    (task) => task?.status === 'In Progress'
  ).length;
  const completedCount = safeTasks.filter(
    (task) => task?.status === 'Completed'
  ).length;

  const totalEl = document.getElementById('totalTasksCount');
  const inProgressEl = document.getElementById('inProgressTasksCount');
  const completedEl = document.getElementById('completedTasksCount');

  if (totalEl) totalEl.textContent = String(totalCount);
  if (inProgressEl) inProgressEl.textContent = String(inProgressCount);
  if (completedEl) completedEl.textContent = String(completedCount);
}

/**
 * Builds the HTML string for a single task card.
 * @param {Object} task
 * @returns {string}
 */
function createTaskCardMarkup(task) {
  const id = escapeHtml(task?.id ?? '');
  const title = escapeHtml(task?.title ?? '');
  const description = escapeHtml(task?.description ?? '');
  const priority = normalizeLabel(task?.priority, PRIORITY_LABELS, 'Medium');
  const status = normalizeLabel(task?.status, STATUS_LABELS, 'Pending');
  const isCompleted = status === 'Completed';
  const dueDateText = formatDueDate(task?.dueDate);

  const priorityClass = PRIORITY_BADGE_CLASSES[priority];
  const statusClass = STATUS_BADGE_CLASSES[status];
  const titleClass = isCompleted
    ? 'text-base font-semibold text-slate-400 line-through dark:text-slate-500'
    : 'text-base font-semibold text-slate-900 dark:text-white';
  const completeBtnClass = isCompleted
    ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500/25'
    : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-400';

  return `
    <article class="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      <div>
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${priorityClass}">
            ${escapeHtml(priority)} Priority
          </span>
          <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusClass}">
            ${escapeHtml(status)}
          </span>
        </div>

        <h3 class="${titleClass} break-words">${title}</h3>
        ${
          description
            ? `<p class="mt-1.5 text-sm text-slate-600 break-words dark:text-slate-300">${description}</p>`
            : '<p class="mt-1.5 text-sm italic text-slate-400 dark:text-slate-500">No description</p>'
        }
      </div>

      <div class="flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-700">
        <span class="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          ${dueDateText}
        </span>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            data-action="toggle-complete"
            data-id="${id}"
            title="${isCompleted ? 'Mark as pending' : 'Mark as completed'}"
            aria-label="${isCompleted ? 'Mark task as pending' : 'Mark task as completed'}"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg transition focus:outline-none focus:ring-2 focus:ring-emerald-500 ${completeBtnClass}"
          >
            <svg class="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </button>

          <button
            type="button"
            data-action="edit"
            data-id="${id}"
            title="Edit task"
            aria-label="Edit task"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-400"
          >
            <svg class="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>

          <button
            type="button"
            data-action="delete"
            data-id="${id}"
            title="Delete task"
            aria-label="Delete task"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <svg class="h-4 w-4 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Renders the task list and toggles the empty state visibility.
 * @param {Array<Object>} tasks
 * @param {{ hasActiveFilters?: boolean }} [options]
 */
export function renderTasks(tasks, options = {}) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const { hasActiveFilters = false } = options;
  const container = document.getElementById('taskListContainer');
  const emptyState = document.getElementById('emptyState');
  const emptyStateTitle = document.getElementById('emptyStateTitle');
  const emptyStateMessage = document.getElementById('emptyStateMessage');
  const clearFiltersBtn = document.getElementById('clearFiltersBtn');

  const isEmpty = safeTasks.length === 0;

  if (emptyState) {
    emptyState.classList.toggle('hidden', !isEmpty);
  }

  if (isEmpty) {
    if (emptyStateTitle) {
      emptyStateTitle.textContent = hasActiveFilters
        ? 'No matching tasks'
        : 'No tasks found';
    }
    if (emptyStateMessage) {
      emptyStateMessage.textContent = hasActiveFilters
        ? 'No tasks match your current search or filter criteria.'
        : 'You do not have any tasks yet. Click "+ Add New Task" to create one.';
    }
    if (clearFiltersBtn) {
      clearFiltersBtn.classList.toggle('hidden', !hasActiveFilters);
    }
  } else if (clearFiltersBtn) {
    clearFiltersBtn.classList.add('hidden');
  }

  if (!container) {
    return;
  }

  container.innerHTML = '';

  if (isEmpty) {
    return;
  }

  container.innerHTML = safeTasks.map(createTaskCardMarkup).join('');
}

/**
 * Opens the Add/Edit Task modal. When a task is provided, populates fields for editing.
 * @param {Object | null} [task]
 */
export function openTaskModal(task = null) {
  const taskModal = document.getElementById('taskModal');
  const taskForm = document.getElementById('taskForm');
  const modalTitle = document.getElementById('modalTitle');
  const taskIdInput = document.getElementById('taskId');
  const titleInput = document.getElementById('taskTitle');
  const descriptionInput = document.getElementById('taskDescription');
  const prioritySelect = document.getElementById('taskPriority');
  const statusSelect = document.getElementById('taskStatus');
  const dueDateInput = document.getElementById('taskDueDate');

  if (taskForm) {
    taskForm.reset();
  }

  if (task) {
    if (modalTitle) modalTitle.textContent = 'Edit Task';
    if (taskIdInput) taskIdInput.value = task.id ?? '';
    if (titleInput) titleInput.value = task.title ?? '';
    if (descriptionInput) descriptionInput.value = task.description ?? '';
    if (prioritySelect) {
      prioritySelect.value = normalizeLabel(
        task.priority,
        PRIORITY_SELECT_VALUES,
        'medium'
      );
    }
    if (statusSelect) {
      statusSelect.value = normalizeLabel(
        task.status,
        STATUS_SELECT_VALUES,
        'pending'
      );
    }
    if (dueDateInput) dueDateInput.value = task.dueDate ?? '';
  } else {
    if (modalTitle) modalTitle.textContent = 'Add New Task';
    if (taskIdInput) taskIdInput.value = '';
  }

  if (taskModal) {
    taskModal.classList.remove('hidden');
  }
  if (titleInput && typeof titleInput.focus === 'function') {
    titleInput.focus();
  }
}

/**
 * Closes the Add/Edit Task modal and resets it back to Add New Task state.
 */
export function closeTaskModal() {
  const taskModal = document.getElementById('taskModal');
  const taskForm = document.getElementById('taskForm');
  const taskIdInput = document.getElementById('taskId');
  const modalTitle = document.getElementById('modalTitle');

  if (taskModal) {
    taskModal.classList.add('hidden');
  }
  if (taskForm) {
    taskForm.reset();
  }
  if (taskIdInput) {
    taskIdInput.value = '';
  }
  if (modalTitle) {
    modalTitle.textContent = 'Add New Task';
  }
}

/**
 * Opens the delete confirmation modal.
 */
export function openDeleteModal() {
  const deleteModal = document.getElementById('deleteModal');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');

  if (deleteModal) {
    deleteModal.classList.remove('hidden');
  }
  if (cancelDeleteBtn && typeof cancelDeleteBtn.focus === 'function') {
    cancelDeleteBtn.focus();
  }
}

/**
 * Closes the delete confirmation modal.
 */
export function closeDeleteModal() {
  const deleteModal = document.getElementById('deleteModal');
  if (deleteModal) {
    deleteModal.classList.add('hidden');
  }
}
