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

  renderAll();
})();
