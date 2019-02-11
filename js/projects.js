// projects.js: sidebar project list and the project header.
const Projects = (() => {
  const listEl = document.getElementById("project-list");
  const titleEl = document.getElementById("project-title");
  const descEl = document.getElementById("project-description");

  function render() {
    const { projects, activeProjectId } = Store.state;
    listEl.innerHTML = "";

    projects.forEach((p) => {
      const open = Store.tasksFor(p.id).filter((t) => t.status !== "done").length;
      const li = document.createElement("li");
      li.className = p.id === activeProjectId ? "active" : "";
      li.innerHTML = `<span class="dot"></span><span class="name"></span><span class="count"></span>`;
      li.querySelector(".dot").style.background = p.color;
      li.querySelector(".name").textContent = p.name;
      li.querySelector(".count").textContent = open || "";
      li.title = p.name;
      li.addEventListener("click", () => Store.setActive(p.id));
      listEl.appendChild(li);
    });

    const active = Store.activeProject();
    titleEl.textContent = active ? active.name : "No project";
    document.getElementById("project-dot").style.background = active ? active.color : "transparent";
    descEl.textContent = active ? active.description || "" : "Create a project to get started.";
  }

  return { render };
})();
