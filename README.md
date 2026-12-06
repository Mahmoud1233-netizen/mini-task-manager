# Mini Task Manager

A clean, modern, and responsive client-side task management web application built with HTML5, Tailwind CSS, and Vanilla JavaScript (ES6 Modules).

## Live Demo

- [Live Demo](YOUR_VERCEL_OR_GITHUB_PAGES_LINK_HERE)

## Features

- **Dashboard Statistics**: Real-time summary cards displaying **Total**, **In Progress**, and **Completed** task counts based on the full task list.
- **Full CRUD Operations**: Create new tasks, edit existing tasks in a pre-populated modal, delete tasks safely via a confirmation modal, and toggle completion status in one click.
- **Real-Time Search & Combined Filtering**: Instant case-insensitive title search paired with Status (`All`, `Pending`, `In Progress`, `Completed`) and Priority (`All`, `Low`, `Medium`, `High`) filters, plus a one-click **Clear Filters** reset in the empty state.
- **Persistent Dark Mode**: Class-based Tailwind dark theme with automatic OS preference detection (`prefers-color-scheme: dark`) and `localStorage` persistence.
- **Client-Side Persistence & XSS Protection**: Tasks are stored safely in `localStorage` under `mini_task_manager_tasks`, and all user-supplied fields are HTML-escaped prior to DOM rendering.
- **Responsive UI**: Mobile-first grid layout and accessible modals (with `Escape` key and outside-click dismissal) tailored for both mobile and desktop screens.

## Tech Stack

- **Markup**: HTML5
- **Styling**: Tailwind CSS (via CDN, `darkMode: 'class'`)
- **Logic**: Vanilla JavaScript (ES6 Modules)
- **Persistence**: Browser `LocalStorage`
- **Version Control**: Git & GitHub

## Project Structure

```text
mini-task-manger/
├── css/
│   └── style.css
├── js/
│   ├── app.js        # Application state, event delegation, filters, and CRUD handlers
│   ├── storage.js    # Safe LocalStorage read/write helpers
│   ├── theme.js      # Persistent light/dark mode initialization and toggle
│   └── ui.js         # Task card rendering, stats updates, XSS escaping, and modal helpers
├── screenshots/
│   └── .gitkeep
├── index.html        # Semantic layout, Tailwind config, dashboard, filters, and modals
└── README.md
```

## How to Run Locally

> **Note:** Because the project uses native ES6 modules (`<script type="module">`), serve it over a local HTTP server rather than opening `index.html` directly via `file://`.

1. **Clone the repository**

   ```bash
   git clone <YOUR_REPOSITORY_URL>
   cd mini-task-manger
   ```

2. **Start a local server**

   - **Option A — VS Code Live Server**: Right-click `index.html` and select **Open with Live Server**.
   - **Option B — Node.js (`serve`)**:

     ```bash
     npx serve .
     ```

3. Open the local URL shown in your terminal (for example, `http://localhost:3000` or `http://127.0.0.1:5500`) in your browser.

## Screenshots

### Desktop (Light Mode)
![Mini Task Manager Desktop Light Mode](./screenshots/desktop-light.png)

### Desktop (Dark Mode)
![Mini Task Manager Desktop Dark Mode](./screenshots/desktop-dark.png)

### Mobile View
![Mini Task Manager Mobile View](./screenshots/mobile-view.png)

## Implementation Approach & Challenges

### Modular Architecture
The codebase is split into focused ES6 modules with clear responsibilities:
- `js/storage.js` encapsulates `localStorage` serialization and defensive JSON parsing (`getTasks`, `saveTasks`).
- `js/ui.js` handles DOM updates (`renderTasks`, `updateDashboardStats`), modal state helpers, and markup generation.
- `js/theme.js` isolates theme detection, class toggling, and preference persistence (`initTheme`).
- `js/app.js` coordinates application state (`tasks`, `filters`), event delegation on `#taskListContainer`, and user workflows.

### Key Challenges & Solutions
1. **Synchronizing Active Filters After Task Updates**  
   *Challenge:* Creating, editing, deleting, or toggling a task's status could easily reset active search/filter views or leave dashboard counters out of sync with filtered results.  
   *Solution:* Routed initial load and every CRUD mutation through a single `applyFiltersAndRender()` pipeline in `js/app.js`. It computes `filteredTasks` from the current `filters` object for `renderTasks()`, while always passing the full `tasks` array to `updateDashboardStats()`.

2. **Preventing XSS / HTML Injection in Rendered Cards**  
   *Challenge:* Rendering task titles and descriptions with template literals risks script or markup injection if a user enters special HTML characters.  
   *Solution:* Added an `escapeHtml()` helper in `js/ui.js` that escapes `&`, `<`, `>`, `"`, and `'` for all interpolated task fields (`id`, `title`, `description`, and fallback dates) before inserting card markup into `#taskListContainer`.

## AI Tools Usage Disclosure

AI coding tools were used during development as a productivity assistant to scaffold the initial structure, brainstorm edge cases (such as XSS escaping, timezone-safe date formatting, and modal backdrop dismissal), and review modular code organization. All generated code and documentation were reviewed, understood, and verified through testing before integrating into `main`.
