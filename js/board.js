// board.js: Kanban columns, task cards, drag and drop, and stats.
const Board = (() => {
  const COLUMNS = [
    { id: "todo", label: "To do" },
    { id: "progress", label: "In progress" },
    { id: "review", label: "Review" },
    { id: "done", label: "Done" },
  ];
  const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

  const boardEl = document.getElementById("board");
  const statsEl = document.getElementById("stats");
  const filters = { search: "", priority: "all" };
  let onOpenTask = () => {};
  let onNewTask = () => {};

  // Local date as YYYY-MM-DD (toISOString alone would use UTC).
  const todayISO = () => {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  function matches(task) {
    if (filters.priority !== "all" && task.priority !== filters.priority) return false;
    if (!filters.search) return true;
    const q = filters.search.toLowerCase();
    return [task.title, task.description, task.assignee].some((s) => (s || "").toLowerCase().includes(q));
  }

  function sortTasks(a, b) {
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      || (a.due || "9999").localeCompare(b.due || "9999");
  }

  // Whole days from today to the due date (negative = overdue).
  function daysUntil(due) {
    const today = new Date(todayISO() + "T00:00:00");
    return Math.round((new Date(due + "T00:00:00") - today) / 86400000);
  }

  function formatDue(due) {
    const n = daysUntil(due);
    if (n === 0) return "Today";
    if (n === 1) return "Tomorrow";
    if (n < 0) return `${-n}d overdue`;
    const d = new Date(due + "T00:00:00");
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  // Stable color per assignee name, from a set of clearly distinct colors.
  const AVATAR_COLORS = ["#5b6cff", "#e5484d", "#2fa36b", "#f0a020", "#b45cf0", "#0ea5b7", "#e8579c", "#7c8597"];
  function avatarColor(name) {
    let hash = 0;
    for (const ch of name.toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function createCard(task) {
    const card = document.createElement("div");
    card.className = "card" + (task.status === "done" ? " is-done" : "");
    card.draggable = true;
    card.dataset.id = task.id;

    const tags = document.createElement("div");
    tags.className = "tags";
    const badge = document.createElement("span");
    badge.className = `badge ${task.priority}`;
    badge.textContent = task.priority;
    tags.appendChild(badge);
    card.appendChild(tags);

    const title = document.createElement("div");
    title.className = "title";
    title.textContent = task.title;
    card.appendChild(title);

    if (task.description) {
      const desc = document.createElement("div");
      desc.className = "desc";
      desc.textContent = task.description;
      card.appendChild(desc);
    }

    const meta = document.createElement("div");
    meta.className = "meta";
    const who = document.createElement("span");
    who.className = "who";
    if (task.assignee) {
      const avatar = document.createElement("span");
      avatar.className = "avatar";
      avatar.style.background = avatarColor(task.assignee.trim());
      avatar.textContent = task.assignee.trim().slice(0, 1).toUpperCase();
      who.append(avatar, task.assignee);
    }
    const due = document.createElement("span");
    due.className = "due";
    if (task.due) {
      due.textContent = formatDue(task.due);
      due.title = task.due;
      if (task.status !== "done") {
        const n = daysUntil(task.due);
        if (n < 0) due.classList.add("overdue");
        else if (n <= 1) due.classList.add("soon");
      }
    }
    meta.append(who, due);
    card.appendChild(meta);

    card.addEventListener("click", () => onOpenTask(task.id));
    card.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", task.id);
      card.classList.add("dragging");
    });
    card.addEventListener("dragend", () => card.classList.remove("dragging"));
    return card;
  }

  function createColumn(col, tasks) {
    const el = document.createElement("div");
    el.className = "column";
    el.dataset.status = col.id;
    el.innerHTML = `<div class="column-header"><span></span><span class="count"></span></div><div class="cards"></div>
      <button class="add-card">+ Add task</button>`;
    el.querySelector(".add-card").addEventListener("click", () => onNewTask(col.id));
    el.querySelector(".column-header span").textContent = col.label;
    el.querySelector(".count").textContent = tasks.length;

    const cards = el.querySelector(".cards");
    if (tasks.length === 0) {
      cards.innerHTML = `<div class="empty">No tasks</div>`;
    } else {
      tasks.sort(sortTasks).forEach((t) => cards.appendChild(createCard(t)));
    }

    el.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.classList.add("drag-over");
    });
    el.addEventListener("dragleave", (e) => {
      if (!el.contains(e.relatedTarget)) el.classList.remove("drag-over");
    });
    el.addEventListener("drop", (e) => {
      e.preventDefault();
      el.classList.remove("drag-over");
      const id = e.dataTransfer.getData("text/plain");
      const task = Store.getTask(id);
      if (task && task.status !== col.id) Store.updateTask(id, { status: col.id });
    });
    return el;
  }

  function renderStats(all) {
    const done = all.filter((t) => t.status === "done").length;
    const overdue = all.filter((t) => t.status !== "done" && t.due && t.due < todayISO()).length;
    const pct = all.length ? Math.round((done / all.length) * 100) : 0;
    const items = [
      ["Total tasks", all.length, ""],
      ["Open", all.length - done, ""],
      ["Overdue", overdue, overdue ? "warn" : ""],
    ];
    statsEl.innerHTML = items
      .map(([label, value, cls]) => `<div class="stat ${cls}"><div class="value">${value}</div><div class="label">${label}</div></div>`)
      .join("")
      + `<div class="stat"><div class="value">${pct}%</div><div class="label">Complete</div>
         <div class="progress-bar"><span style="width:${pct}%"></span></div></div>`;
  }

  function render() {
    boardEl.innerHTML = "";
    const project = Store.activeProject();
    if (!project) {
      statsEl.innerHTML = "";
      boardEl.innerHTML = `<div class="empty-state"><div class="big">🗂️</div>No projects yet. Click <b>+</b> in the sidebar to create one.</div>`;
      return;
    }
    const all = Store.tasksFor(project.id);
    renderStats(all);
    const visible = all.filter(matches);
    COLUMNS.forEach((col) => {
      boardEl.appendChild(createColumn(col, visible.filter((t) => t.status === col.id)));
    });
  }

  return {
    render,
    setFilter(key, value) { filters[key] = value; render(); },
    onOpen(fn) { onOpenTask = fn; },
    onNew(fn) { onNewTask = fn; },
  };
})();
