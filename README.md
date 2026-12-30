# TaskPilot – Premium Project Management Dashboard

TaskPilot is a modern, responsive React Single-Page Application (SPA) built with Vite for managing multi-project workflows, deliverables, deadlines, Kanban boards, and real-time productivity analytics — powered completely by client-side state and `localStorage` persistence with zero external backend required.

**Built for:** Workora Web Development – Task 7 (React Single-Page Application)

- **GitHub Repository:** `https://github.com/<your-username>/taskpilot-dashboard`
- **Live Demo:** `https://taskpilot-dashboard.vercel.app`

![TaskPilot Dashboard Screenshot](screenshot.png)

---

## Key Features

- **Executive Dashboard:** Personalized greeting, live KPI cards (Total Projects, Total Tasks, Completed Tasks, Pending Tasks), SVG productivity progress ring, stacked status overview, upcoming deadlines list, and recently updated projects.
- **Project Management:** Create, edit, and delete projects with descriptions, custom color themes, live completion percentages, task counts, and an interactive Project Detail modal.
- **Full Task Management:** Create, edit, delete, and complete tasks with titles, descriptions, project associations, priorities (`High`, `Medium`, `Low`), deadlines, and workflow statuses (`To Do`, `In Progress`, `Completed`).
- **Search, Filtering & Sorting:** Instant keyword search across task titles/descriptions, filter by project, priority, status, and quick completion state, sort by deadline or priority, and clear all active filters in one click.
- **Interactive Kanban Board:** Three-column workflow (`To Do`, `In Progress`, `Completed`) supporting HTML5 drag-and-drop as well as accessible stage selectors and step buttons.
- **Productivity Analytics:** Real-time priority distribution, task status distribution, and per-project completion breakdowns calculated directly from live application state.
- **Safeguards & Feedback:** Controlled form validation, confirmation dialogs prior to destructive deletions, responsive slide-over mobile navigation, and toast notifications.

---

## Technologies Used

- **React 19** (`useState`, `useEffect`, functional components, props)
- **Vite 8** (`@vitejs/plugin-react` for fast HMR and optimized production builds)
- **Modern CSS3** (CSS Grid, Flexbox, custom properties, responsive breakpoints)
- **Browser `localStorage`** (Client-side JSON persistence)
- **Node.js** (`check.mjs` automated verification suite)

---

## Project Folder Structure

```text
starter/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Analytics.jsx          # Productivity, priority, status & project charts
│   │   ├── ConfirmDialog.jsx      # Confirmation modal for destructive actions
│   │   ├── Dashboard.jsx          # Main overview, KPIs, progress ring & deadlines
│   │   ├── FilterBar.jsx          # Quick filters, dropdown filters, sort & clear
│   │   ├── Header.jsx             # Top bar with search, view metadata & quick actions
│   │   ├── Icons.jsx              # Reusable inline SVG icon components
│   │   ├── KanbanBoard.jsx        # 3-column Kanban board with drag-and-drop & move controls
│   │   ├── ProjectCard.jsx        # Individual project card with progress bar & actions
│   │   ├── ProjectDetailModal.jsx # Modal displaying project metrics & deliverables
│   │   ├── ProjectList.jsx        # Responsive grid of projects with empty state
│   │   ├── ProjectModal.jsx       # Controlled create/edit project modal with color picker
│   │   ├── Sidebar.jsx            # Left navigation drawer & workspace productivity pulse
│   │   ├── Summary.jsx            # Live task count summary & clear-completed action
│   │   ├── TaskForm.jsx           # Controlled task creation/editing form with validation
│   │   ├── TaskItem.jsx           # Individual task row with badges, status & actions
│   │   ├── TaskList.jsx           # Filtered task list with empty-state handling
│   │   └── ToastList.jsx          # Action & error toast notification stack
│   ├── data/
│   │   └── seedData.js            # Realistic initial sample projects and tasks
│   ├── utils/
│   │   ├── taskpilotHelpers.js    # Pure stats, deadline, filtering, sorting & validation helpers
│   │   └── taskpilotStorage.js    # Safe localStorage load/save helpers for TaskPilot
│   ├── App.jsx                    # Root state container, view routing & event handlers
│   ├── index.css                  # Deep navy, off-white, teal & coral design system
│   ├── main.jsx                   # React DOM entry point
│   ├── storage.js                 # Starter storage helpers (day-board.tasks)
│   └── tasks.js                   # Pure task array utilities & validation
├── check.mjs                      # Automated Workora assignment test suite
├── index.html                     # Root HTML document
├── package.json                   # Dependencies and npm scripts
├── README.md                      # Project documentation
└── vite.config.js                 # Vite configuration (React plugin + relative base './')
```

---

## React Architecture: Components, `useState`, `props`, and `useEffect`

- **`App.jsx` (State Owner):** Holds the core application state via `useState`—including `projects`, `pilotTasks`, `activeView`, search/filter/sort states, modal states, and toast notifications (plus `tasks` and `filter` for compatibility with the starter suite). All state mutations happen through pure functional updates inside `App` (`handleAddPilotTask`, `handleSaveTaskEdit`, `handleTogglePilotTask`, `handleChangePilotTaskStatus`, `handleSaveProject`, etc.).
- **Unidirectional Data Flow (`props`):** `App` passes read-only slices of data (`projects`, `tasks`, `stats`, `filteredTasks`) and callback functions (`onAdd`, `onToggle`, `onDelete`, `onStatusChange`, `onEdit`) down to child components such as `Sidebar`, `Header`, `Dashboard`, `ProjectList`, `ProjectCard`, `TaskForm`, `TaskList`, `TaskItem`, `KanbanBoard`, `Analytics`, and `Summary`. Child components never mutate parent state directly—user interactions invoke callbacks passed via props.
- **Controlled Inputs:** Forms in `TaskForm` and `ProjectModal` bind every `<input>`, `<textarea>`, and `<select>` to local `useState` values and validate inputs before invoking parent callbacks.
- **Side Effects (`useEffect`):** `App` uses `useEffect` with `[storage, projects, pilotTasks]` and `[storage, tasks]` dependency arrays to synchronize changes to `localStorage` automatically whenever projects or tasks update, while lazy `useState(() => ...)` initializers read saved data once on mount.

---

## `localStorage` Persistence

TaskPilot stores workspace data locally in the browser under structured keys:

- `taskpilot.projects` — JSON array of project objects (`id`, `name`, `description`, `color`, `updatedAt`)
- `taskpilot.tasks` — JSON array of task objects (`id`, `title`, `description`, `projectId`, `priority`, `deadline`, `status`, `done`, `updatedAt`)
- `taskpilot.initialized` — Tracks whether initial sample data has been seeded so deleted starter items stay deleted across refreshes
- `day-board.tasks` — Maintained via `src/storage.js` for original assignment compatibility

All reads validate parsed JSON shapes safely and fall back gracefully if `localStorage` is unavailable or corrupted.

---

## Installation & Running Locally

Requires **Node.js 20.19+** (or compatible LTS) and `npm`.

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open the local URL printed in the terminal (default: `http://localhost:5173`).
3. **Preview the production build locally:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Testing & Verification

1. **Run the automated Workora assignment checks:**
   ```bash
   node check.mjs
   ```
2. **Verify the production build:**
   ```bash
   npm run build
   ```
3. **Manual UI & Persistence Verification:**
   - Create, edit, and delete projects (confirming color updates, task counts, and confirmation prompt).
   - Add, edit, complete, and delete tasks across projects; verify search, project/priority/status filters, sorting, and "Clear Filters".
   - Move tasks between `To Do`, `In Progress`, and `Completed` on the Kanban board using both drag-and-drop and stage controls.
   - Verify Dashboard KPIs and Analytics distributions update live, then refresh the browser to confirm `localStorage` persistence.
   - Test desktop, tablet, and mobile layouts (`< 768px`) to confirm drawer navigation and responsive grids.

---

## Deployment Instructions

`vite.config.js` is configured with `base: './'`, making the built `dist/` folder ready for root domains or subpaths:

- **Vercel:** Connect the GitHub repository, set the root directory to `starter` (if nested), build command `npm run build`, and output directory `dist`.
- **Netlify:** Set build command `npm run build` and publish directory `dist`.
- **GitHub Pages:** Run `npm run build` and deploy the `dist/` directory.
