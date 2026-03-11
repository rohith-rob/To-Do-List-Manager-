const STORAGE_KEY = "tlm_tasks_v1";

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function uid() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

const els = {
  input: document.getElementById("taskInput"),
  addBtn: document.getElementById("addBtn"),
  list: document.getElementById("taskList"),
  empty: document.getElementById("emptyState"),
  total: document.getElementById("totalCount"),
  completed: document.getElementById("completedCount"),
  remaining: document.getElementById("remainingCount"),
  reminder: document.getElementById("reminder"),
  reminderOk: document.getElementById("reminderOk"),
};

let tasks = loadTasks();

function updateCounts() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;

  els.total.textContent = String(total);
  els.completed.textContent = String(completed);
  els.remaining.textContent = String(remaining);
}

function render() {
  els.list.innerHTML = "";

  if (tasks.length === 0) {
    els.empty.hidden = false;
  } else {
    els.empty.hidden = true;
  }

  for (const task of tasks) {
    const li = document.createElement("li");
    li.className = `item${task.completed ? " completed" : ""}`;
    li.dataset.id = task.id;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "checkbox";
    cb.checked = Boolean(task.completed);
    cb.ariaLabel = "Mark task as completed";

    const text = document.createElement("div");
    text.className = "text";
    text.textContent = task.text;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn btn-danger";
    del.textContent = "Delete";

    cb.addEventListener("change", () => {
      task.completed = cb.checked;
      saveTasks(tasks);
      render();
    });

    del.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks(tasks);
      render();
    });

    li.append(cb, text, del);
    els.list.appendChild(li);
  }

  updateCounts();
}

function addTaskFromInput() {
  const text = normalizeText(els.input.value || "");
  if (!text) {
    els.input.focus();
    els.input.value = "";
    return;
  }

  tasks.unshift({
    id: uid(),
    text,
    completed: false,
    createdAt: Date.now(),
  });

  saveTasks(tasks);
  els.input.value = "";
  els.input.focus();
  render();
}

function showReminderIfNeeded() {
  const hasPending = tasks.some((t) => !t.completed);
  if (!hasPending) return;

  els.reminder.hidden = false;
  els.reminderOk.focus();
}

function hideReminder() {
  els.reminder.hidden = true;
  els.input.focus();
}

els.addBtn.addEventListener("click", addTaskFromInput);
els.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTaskFromInput();
});

els.reminderOk.addEventListener("click", hideReminder);
els.reminder.addEventListener("click", (e) => {
  if (e.target === els.reminder) hideReminder();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !els.reminder.hidden) hideReminder();
});

render();
window.addEventListener("load", showReminderIfNeeded, { once: true });
