// Quest Journal: a to-do list that is saved in the browser with localStorage.

const STORAGE_KEY = "questTasks";
const THEME_KEY = "questTheme";

// ---------- Elements on the page ----------
const form = document.getElementById("form");
const textInput = document.getElementById("text");
const noteInput = document.getElementById("note");
const errorText = document.getElementById("error");
const list = document.getElementById("list");
const countText = document.getElementById("count");
const emptyText = document.getElementById("empty");
const progressBar = document.getElementById("progress-bar");
const filters = document.getElementById("filters");
const clearButton = document.getElementById("clear");
const themeSwitch = document.getElementById("theme-switch");

// ---------- State: everything the page shows comes from these ----------
let tasks = load();      // each task: { id, text, note, done }
let filter = "all";      // "all", "active" or "done"
let editingId = null;    // the task whose note is being edited
let draft = "";          // what has been typed in that note editor
let newestId = null;     // used to animate a task that was just added

// ---------- Saving and loading ----------
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    // Keep only entries that really look like tasks
    return saved
      .filter((t) => t && typeof t.id === "number" && typeof t.text === "string")
      .map((t) => ({
        id: t.id,
        text: t.text,
        note: typeof t.note === "string" ? t.note : "",
        done: t.done === true,
      }));
  } catch (error) {
    return []; // damaged or blocked storage: start with an empty list
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    errorText.textContent = "Your browser is blocking storage, so changes will be lost on reload.";
  }
}

// ---------- Small helper to build elements safely ----------
function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text; // textContent never runs typed HTML
  return element;
}

function makeButton(label, action, className, task) {
  const button = make("button", className, label);
  button.type = "button";
  button.dataset.action = action;
  button.setAttribute("aria-label", `${label}: ${task.text}`);
  return button;
}

// ---------- Drawing the page from the state ----------
function createQuest(task) {
  const item = make("li", "quest");
  item.dataset.id = task.id;
  if (task.done) item.classList.add("done");
  if (task.id === newestId) item.classList.add("new");

  const checkbox = make("input");
  checkbox.type = "checkbox";
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.done;
  checkbox.dataset.action = "toggle";

  const body = make("div", "quest-body");
  const title = make("label", "quest-title", task.text);
  title.htmlFor = checkbox.id;
  body.append(title);

  if (task.id === editingId) {
    const editor = make("div", "note-editor");
    const area = make("textarea");
    area.rows = 3;
    area.maxLength = 500;
    area.value = draft;
    area.setAttribute("aria-label", `Points to remember for ${task.text}`);

    const buttons = make("div", "actions");
    buttons.append(
      makeButton("Save note", "save-note", "btn primary", task),
      makeButton("Cancel", "cancel-note", "btn", task)
    );
    editor.append(area, buttons);
    body.append(editor);
  } else {
    if (task.note) body.append(make("p", "quest-note", task.note));

    const actions = make("div", "actions");
    actions.append(
      makeButton(task.note ? "Edit note" : "Add note", "edit-note", "link", task),
      makeButton("Delete", "delete", "link", task)
    );
    if (task.done) actions.append(make("span", "stamp", "CLEARED"));
    body.append(actions);
  }

  item.append(checkbox, body);
  return item;
}

function render() {
  const left = tasks.filter((t) => !t.done).length;
  const finished = tasks.length - left;

  const visible = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  list.replaceChildren(...visible.map(createQuest));
  newestId = null;

  countText.textContent = `${left} ${left === 1 ? "quest" : "quests"} left`;
  progressBar.style.width = tasks.length ? `${(finished / tasks.length) * 100}%` : "0";
  clearButton.hidden = finished === 0;

  if (visible.length > 0) emptyText.textContent = "";
  else if (tasks.length === 0) emptyText.textContent = "Your journal is empty. Add your first quest above.";
  else if (filter === "active") emptyText.textContent = "All quests cleared. Well done!";
  else emptyText.textContent = "No finished quests yet.";
}

// Redrawing replaces the buttons, so put the keyboard focus back where it was
function focusIn(id, selector) {
  const element = list.querySelector(`li[data-id="${id}"] ${selector}`);
  if (element) element.focus();
  else filters.querySelector('[aria-pressed="true"]').focus();
}

// ---------- Adding a task (button click or Enter key) ----------
form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const text = textInput.value.trim();
  if (!text) {
    errorText.textContent = "Please type a quest before adding it.";
    textInput.focus();
    return;
  }

  // The id is the current time, nudged upwards if needed so two tasks never share one
  const id = Math.max(Date.now(), ...tasks.map((t) => t.id + 1));
  const task = { id, text, note: noteInput.value.trim(), done: false };
  tasks.unshift(task); // newest goes on top
  newestId = task.id;
  if (filter === "done") setFilter("all"); // so the new task can be seen

  errorText.textContent = "";
  form.reset();
  textInput.focus();
  save();
  render();
});

textInput.addEventListener("input", () => { errorText.textContent = ""; });

// Ctrl + Enter adds the task from the note box (plain Enter makes a new line there)
noteInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) form.requestSubmit();
});

// ---------- One listener for every button inside the list (event delegation) ----------
list.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;

  const action = control.dataset.action;
  const id = Number(control.closest("li").dataset.id);
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  let focusTarget = '[data-action="edit-note"]';

  if (action === "toggle") {
    task.done = control.checked;
    focusTarget = '[data-action="toggle"]';
  } else if (action === "delete") {
    tasks = tasks.filter((t) => t.id !== id);
    if (editingId === id) editingId = null;
  } else if (action === "edit-note") {
    editingId = id;
    draft = task.note;
    focusTarget = "textarea";
  } else if (action === "save-note") {
    task.note = draft.trim();
    editingId = null;
  } else if (action === "cancel-note") {
    editingId = null;
  }

  save();
  render();
  focusIn(id, focusTarget);
});

// Remember what is typed in the note editor
list.addEventListener("input", (event) => {
  if (event.target.matches("textarea")) draft = event.target.value;
});

// Escape cancels, Ctrl + Enter saves
list.addEventListener("keydown", (event) => {
  if (!event.target.matches("textarea")) return;
  const item = event.target.closest("li");
  if (event.key === "Escape") item.querySelector('[data-action="cancel-note"]').click();
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    item.querySelector('[data-action="save-note"]').click();
  }
});

// ---------- Filters and "Clear completed" ----------
function setFilter(name) {
  filter = name;
  filters.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === name));
  });
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  setFilter(button.dataset.filter);
  render();
});

clearButton.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  if (!tasks.some((t) => t.id === editingId)) editingId = null;
  save();
  render();
  textInput.focus();
});

// ---------- Light and dark theme ----------
function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute("aria-checked", String(theme === "dark"));
}

themeSwitch.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  showTheme(theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (error) { /* theme just won't be remembered */ }
});

// ---------- Start ----------
document.getElementById("today").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "long", day: "numeric", month: "long",
});
showTheme(document.documentElement.dataset.theme);
render();
