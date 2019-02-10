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

  renderAll();
})();
