// dialogs.js: create/edit dialogs for tasks and projects.
const Dialogs = (() => {
  const taskDialog = document.getElementById("task-dialog");
  const taskForm = document.getElementById("task-form");
  let editingTaskId = null;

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

  return { openTask };
})();
