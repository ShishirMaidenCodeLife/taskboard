// storage.js: app state and persistence in localStorage.
const Store = (() => {
  const KEY = "taskboard.v1";

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function seed() {
    const projectId = uid();
    const today = new Date();
    const inDays = (n) => {
      const d = new Date(today);
      d.setDate(d.getDate() + n);
      return d.toISOString().slice(0, 10);
    };
    return {
      activeProjectId: projectId,
      projects: [
        {
          id: projectId,
          name: "Website Redesign",
          description: "Refresh the marketing site with a new look.",
          color: "#4f7cff",
          createdAt: Date.now(),
        },
      ],
      tasks: [
        { id: uid(), projectId, title: "Collect design references", description: "Gather 10 sites we like.", status: "done", priority: "low", assignee: "Alex", due: inDays(-3), createdAt: Date.now() },
        { id: uid(), projectId, title: "Wireframe home page", description: "", status: "review", priority: "medium", assignee: "Sam", due: inDays(1), createdAt: Date.now() },
        { id: uid(), projectId, title: "Build navigation component", description: "Responsive, with a mobile menu.", status: "progress", priority: "high", assignee: "Alex", due: inDays(4), createdAt: Date.now() },
        { id: uid(), projectId, title: "Write copy for About page", description: "", status: "todo", priority: "medium", assignee: "", due: inDays(7), createdAt: Date.now() },
      ],
    };
  }

  function isValid(data) {
    return data && Array.isArray(data.projects) && Array.isArray(data.tasks);
  }

  let state;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY));
    state = isValid(parsed) ? parsed : seed();
  } catch {
    state = seed();
  }

  const listeners = [];

  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((fn) => fn(state));
  }

  return {
    uid,
    get state() { return state; },
    subscribe(fn) { listeners.push(fn); },

    // Projects
    activeProject() {
      return state.projects.find((p) => p.id === state.activeProjectId) || null;
    },
    setActive(id) { state.activeProjectId = id; save(); },
    addProject(data) {
      const project = { id: uid(), createdAt: Date.now(), ...data };
      state.projects.push(project);
      state.activeProjectId = project.id;
      save();
      return project;
    },
    updateProject(id, data) {
      Object.assign(state.projects.find((p) => p.id === id), data);
      save();
    },
    deleteProject(id) {
      state.projects = state.projects.filter((p) => p.id !== id);
      state.tasks = state.tasks.filter((t) => t.projectId !== id);
      if (state.activeProjectId === id) {
        state.activeProjectId = state.projects[0] ? state.projects[0].id : null;
      }
      save();
    },

    // Tasks
    tasksFor(projectId) { return state.tasks.filter((t) => t.projectId === projectId); },
    getTask(id) { return state.tasks.find((t) => t.id === id); },
    addTask(data) {
      state.tasks.push({ id: uid(), createdAt: Date.now(), ...data });
      save();
    },
    updateTask(id, data) {
      Object.assign(state.tasks.find((t) => t.id === id), data);
      save();
    },
    deleteTask(id) {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      save();
    },

    // Import / export
    exportJSON() { return JSON.stringify(state, null, 2); },
    importJSON(text) {
      const data = JSON.parse(text);
      if (!isValid(data)) throw new Error("File is not a Taskboard export.");
      if (!data.projects.some((p) => p.id === data.activeProjectId)) {
        data.activeProjectId = data.projects[0] ? data.projects[0].id : null;
      }
      state = data;
      save();
    },
  };
})();
