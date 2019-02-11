// app.js: wires the modules together.
(() => {
  const addTaskBtn = document.getElementById("add-task-btn");
  const editProjectBtn = document.getElementById("edit-project-btn");

  function renderAll() {
    Projects.render();
    Board.render();
    const hasProject = !!Store.activeProject();
    addTaskBtn.disabled = !hasProject;
    editProjectBtn.disabled = !hasProject;
  }

  Store.subscribe(renderAll);
  Board.onOpen((id) => Dialogs.openTask(id));
  Board.onNew((status) => Dialogs.openTask(null, { status }));

  // Light / dark theme, remembered between visits.
  const THEME_KEY = "taskboard.theme";
  const themeBtn = document.getElementById("theme-btn");
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeBtn.textContent = theme === "dark" ? "☀ Light mode" : "☾ Dark mode";
  }
  applyTheme(localStorage.getItem(THEME_KEY)
    || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  addTaskBtn.addEventListener("click", () => Dialogs.openTask());
  editProjectBtn.addEventListener("click", () => Dialogs.openProject(Store.state.activeProjectId));
  document.getElementById("add-project-btn").addEventListener("click", () => Dialogs.openProject());

  document.getElementById("search-input").addEventListener("input", (e) => Board.setFilter("search", e.target.value.trim()));
  document.getElementById("priority-filter").addEventListener("change", (e) => Board.setFilter("priority", e.target.value));

  // Keyboard shortcut: "n" opens a new task.
  document.addEventListener("keydown", (e) => {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);
    if (e.key === "n" && !typing && !document.querySelector("dialog[open]") && Store.activeProject()) {
      e.preventDefault();
      Dialogs.openTask();
    }
  });

  // Export / import
  document.getElementById("export-btn").addEventListener("click", () => {
    const blob = new Blob([Store.exportJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `taskboard-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("import-input").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      Store.importJSON(await file.text());
    } catch (err) {
      alert("Import failed: " + err.message);
    }
    e.target.value = "";
  });

  renderAll();
})();
