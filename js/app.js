// Main application entry point for Mini Task Manager
import { initTheme } from './theme.js';

function initApp() {
  initTheme();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
