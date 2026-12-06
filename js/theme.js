const THEME_STORAGE_KEY = 'theme';

/**
 * Reads the persisted theme from localStorage if valid.
 * @returns {'dark' | 'light' | null}
 */
function getSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    return null;
  }
}

/**
 * Persists the selected theme to localStorage.
 * @param {'dark' | 'light'} theme
 */
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors (e.g., private mode or restricted storage)
  }
}

/**
 * Resolves the initial theme from storage or system preference.
 * @returns {'dark' | 'light'}
 */
function getPreferredTheme() {
  const saved = getSavedTheme();
  if (saved) {
    return saved;
  }
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

/**
 * Applies the active theme class and syncs the toggle button icons/ARIA state.
 * @param {'dark' | 'light'} theme
 * @param {HTMLElement | null} toggleBtn
 */
function applyTheme(theme, toggleBtn) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);

  if (!toggleBtn) {
    return;
  }

  const moonIcon = toggleBtn.querySelector('#moonIcon');
  const sunIcon = toggleBtn.querySelector('#sunIcon');

  if (moonIcon && sunIcon) {
    moonIcon.classList.toggle('hidden', isDark);
    sunIcon.classList.toggle('hidden', !isDark);
  }

  toggleBtn.setAttribute('aria-pressed', String(isDark));
  toggleBtn.setAttribute(
    'aria-label',
    isDark ? 'Switch to light mode' : 'Switch to dark mode'
  );
}

/**
 * Initializes persistent dark mode and wires up the header toggle button.
 */
export function initTheme() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  applyTheme(getPreferredTheme(), toggleBtn);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const nextTheme = document.documentElement.classList.contains('dark')
        ? 'light'
        : 'dark';
      applyTheme(nextTheme, toggleBtn);
      saveTheme(nextTheme);
    });
  }

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', (event) => {
        if (!getSavedTheme()) {
          applyTheme(event.matches ? 'dark' : 'light', toggleBtn);
        }
      });
    }
  }
}
