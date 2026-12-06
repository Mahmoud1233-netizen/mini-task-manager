export const TASKS_STORAGE_KEY = 'mini_task_manager_tasks';

/**
 * Retrieves the persisted tasks array from localStorage safely.
 * @returns {Array<Object>}
 */
export function getTasks() {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Serializes and saves the tasks array to localStorage.
 * @param {Array<Object>} tasks
 */
export function saveTasks(tasks) {
  try {
    const payload = Array.isArray(tasks) ? tasks : [];
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors (e.g., quota exceeded or restricted storage)
  }
}
