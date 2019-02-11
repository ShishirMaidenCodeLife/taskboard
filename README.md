# Taskboard

A lightweight project management app that runs in the browser. It has no
dependencies and no build step, and it stores everything in `localStorage`.

## Features

- **Multiple projects**, each with its own color and description
- **Kanban board** with four columns: To do, In progress, Review, Done
- **Drag and drop** cards between columns
- **Tasks** with priority, assignee, due date and description
- **Overdue highlighting** and per-project stats (open, overdue, % complete)
- **Search and filter** by text or priority
- **Export / import** all data as JSON
- **Light and dark themes**, remembered between visits
- Priority badges, friendly due dates ("Today", "2d overdue") and an
  "+ Add task" button in every column
- Keyboard shortcut: press `n` to add a task

## Usage

Open `index.html` in a browser. To serve it locally instead:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Project layout

- `index.html`: page markup and dialogs
- `css/styles.css`: styling
- `js/storage.js`: state, persistence, import/export
- `js/projects.js`: sidebar project list and header
- `js/board.js`: Kanban board, cards, drag and drop, stats
- `js/dialogs.js`: task and project create/edit dialogs
- `js/app.js`: entry point that wires everything together
