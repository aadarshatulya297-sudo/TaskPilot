// Realistic initial projects and tasks for TaskPilot.
// Deadlines are computed relative to today so upcoming and due-soon states stay accurate.

function offsetDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    name: 'TaskPilot Web Platform',
    description: 'Design and engineer the responsive SaaS dashboard, Kanban workflow, and local persistence engine.',
    color: '#0d9488',
    updatedAt: offsetDate(0),
  },
  {
    id: 'proj-2',
    name: 'Q1 Product Launch',
    description: 'Coordinate release checklist, customer onboarding docs, and launch-day marketing assets.',
    color: '#f43f5e',
    updatedAt: offsetDate(-1),
  },
  {
    id: 'proj-3',
    name: 'Mobile Sync Companion',
    description: 'Offline-first mobile task capture with instant status updates and priority push reminders.',
    color: '#1e3a8a',
    updatedAt: offsetDate(-2),
  },
  {
    id: 'proj-4',
    name: 'Cloud CI & Telemetry',
    description: 'Automated test runners, bundle size budgets, and zero-downtime preview deployments.',
    color: '#d97706',
    updatedAt: offsetDate(-4),
  },
];

export const INITIAL_PILOT_TASKS = [
  {
    id: 101,
    title: 'Finalize executive KPI summary cards',
    description: 'Ensure total projects, completion percentage, and productivity metrics calculate dynamically from state.',
    projectId: 'proj-1',
    priority: 'High',
    deadline: offsetDate(0),
    status: 'Completed',
    done: true,
    updatedAt: offsetDate(0),
  },
  {
    id: 102,
    title: 'Build drag-and-drop Kanban columns',
    description: 'Support HTML5 drag-and-drop plus accessible quick-move controls across To Do, In Progress, and Completed.',
    projectId: 'proj-1',
    priority: 'High',
    deadline: offsetDate(1),
    status: 'In Progress',
    done: false,
    updatedAt: offsetDate(0),
  },
  {
    id: 103,
    title: 'Implement multi-criteria task filters',
    description: 'Combine live search with project, priority, status filtering, and deadline/priority sorting.',
    projectId: 'proj-1',
    priority: 'Medium',
    deadline: offsetDate(3),
    status: 'To Do',
    done: false,
    updatedAt: offsetDate(-1),
  },
  {
    id: 104,
    title: 'Publish interactive product tour deck',
    description: 'Capture high-resolution dashboard screenshots and annotate key productivity workflows for stakeholders.',
    projectId: 'proj-2',
    priority: 'High',
    deadline: offsetDate(2),
    status: 'In Progress',
    done: false,
    updatedAt: offsetDate(0),
  },
  {
    id: 105,
    title: 'Draft onboarding email sequence',
    description: 'Write a 3-part welcome series covering project setup, Kanban boards, and weekly analytics reviews.',
    projectId: 'proj-2',
    priority: 'Medium',
    deadline: offsetDate(5),
    status: 'To Do',
    done: false,
    updatedAt: offsetDate(-1),
  },
  {
    id: 106,
    title: 'Approve brand palette & typography tokens',
    description: 'Standardize deep navy, off-white, teal, and subtle coral variables across all UI surfaces.',
    projectId: 'proj-2',
    priority: 'Low',
    deadline: offsetDate(-2),
    status: 'Completed',
    done: true,
    updatedAt: offsetDate(-2),
  },
  {
    id: 107,
    title: 'Optimize mobile drawer navigation',
    description: 'Add smooth slide-over sidebar behavior and touch-friendly tap targets below 768px viewports.',
    projectId: 'proj-3',
    priority: 'High',
    deadline: offsetDate(-1),
    status: 'In Progress',
    done: false,
    updatedAt: offsetDate(0),
  },
  {
    id: 108,
    title: 'Add offline storage conflict recovery',
    description: 'Guard localStorage reads with schema validation and safe fallback defaults.',
    projectId: 'proj-3',
    priority: 'Medium',
    deadline: offsetDate(6),
    status: 'Completed',
    done: true,
    updatedAt: offsetDate(-3),
  },
  {
    id: 109,
    title: 'Configure Vite production asset chunking',
    description: 'Verify relative base paths and clean production bundle output for Vercel and GitHub Pages.',
    projectId: 'proj-4',
    priority: 'Medium',
    deadline: offsetDate(4),
    status: 'Completed',
    done: true,
    updatedAt: offsetDate(-2),
  },
  {
    id: 110,
    title: 'Audit keyboard focus & ARIA landmarks',
    description: 'Verify accessible labels on forms, modal dialogs, confirmation prompts, and status pills.',
    projectId: 'proj-4',
    priority: 'Low',
    deadline: offsetDate(9),
    status: 'To Do',
    done: false,
    updatedAt: offsetDate(-4),
  },
];
