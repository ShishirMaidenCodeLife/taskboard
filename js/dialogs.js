// dialogs.js: create/edit dialogs for tasks and projects.
const Dialogs = (() => {
  const taskDialog = document.getElementById("task-dialog");
  const taskForm = document.getElementById("task-form");
  const projectDialog = document.getElementById("project-dialog");
  const projectForm = document.getElementById("project-form");
  let editingTaskId = null;
  let editingProjectId = null;

  document.querySelectorAll("[data-close]").forEach((btn) =>
    btn.addEventListener("click", () => btn.closest("dialog").close())
  );

  const formData = (form) => Object.fromEntries(new FormData(form).entries());

  // ---- Tasks ----
  function openTask(id = null, defaults = {}) {
    editingTaskId = id;
    const task = id ? Store.getTask(id) : { status: "todo", priority: "medium", ...defaults };
    taskForm.reset();
    ["title", "description", "status", "priority", "assignee", "due"].forEach((f) => {
      taskForm.elements[f].value = task[f] || "";
    });
    document.getElementById("task-dialog-title").textContent = id ? "Edit task" : "New task";
    document.getElementById("delete-task-btn").hidden = !id;
    taskDialog.showModal();
    taskForm.elements.title.focus();
  }

  taskForm.addEventListener("submit", () => {
    const data = formData(taskForm);
    data.title = data.title.trim();
    if (!data.title) return;
    if (editingTaskId) Store.updateTask(editingTaskId, data);
    else Store.addTask({ ...data, projectId: Store.state.activeProjectId });
  });

  document.getElementById("delete-task-btn").addEventListener("click", () => {
    if (editingTaskId && confirm("Delete this task?")) {
      Store.deleteTask(editingTaskId);
      taskDialog.close();
    }
  });

  // ---- Projects ----
  function openProject(id = null) {
    editingProjectId = id;
    const project = id ? Store.state.projects.find((p) => p.id === id) : { color: "#4f7cff" };
    projectForm.reset();
    projectForm.elements.name.value = project.name || "";
    projectForm.elements.description.value = project.description || "";
    projectForm.elements.color.value = project.color;
    document.getElementById("project-dialog-title").textContent = id ? "Edit project" : "New project";
    document.getElementById("delete-project-btn").hidden = !id;
    projectDialog.showModal();
    projectForm.elements.name.focus();
  }

  projectForm.addEventListener("submit", () => {
    const data = formData(projectForm);
    data.name = data.name.trim();
    if (!data.name) return;
    if (editingProjectId) Store.updateProject(editingProjectId, data);
    else Store.addProject(data);
  });

  document.getElementById("delete-project-btn").addEventListener("click", () => {
    if (editingProjectId && confirm("Delete this project and all of its tasks?")) {
      Store.deleteProject(editingProjectId);
      projectDialog.close();
    }
  });

  return { openTask, openProject };
})();
