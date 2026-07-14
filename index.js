const STORAGE_KEY = "task-manager-tasks-v1";
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskDate = document.getElementById("task-date");
const taskList = document.getElementById("task-list");
const stats = document.getElementById("stats");
const filterSelect = document.getElementById("filter");
const clearCompletedButton = document.getElementById("clear-completed");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    console.error("Failed to load tasks", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTask(text, dueDate) {
  return {
    id: crypto.randomUUID(),
    text: text.trim(),
    dueDate: dueDate || "",
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

function formatDueDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString + "T00:00:00");
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
}

function getVisibleTasks() {
  switch (currentFilter) {
    case "active":
      return tasks.filter((task) => !task.completed);
    case "completed":
      return tasks.filter((task) => task.completed);
    default:
      return tasks;
  }
}

function render() {
  const visibleTasks = getVisibleTasks();
  taskList.innerHTML = "";

  if (visibleTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = currentFilter === "completed"
      ? "No completed tasks yet."
      : currentFilter === "active"
        ? "You are all caught up."
        : "No tasks yet. Add your first one above.";
    taskList.appendChild(empty);
    updateStats();
    return;
  }

  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const content = document.createElement("label");
    content.className = "task-content";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.dataset.id = task.id;

    const body = document.createElement("div");
    body.className = "task-body";

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const meta = document.createElement("span");
    meta.className = "task-meta";
    const parts = [];
    if (task.dueDate) {
      parts.push(`Due ${formatDueDate(task.dueDate)}`);
    }
    parts.push(task.completed ? "Completed" : "Pending");
    meta.textContent = parts.join(" • ");

    body.appendChild(text);
    body.appendChild(meta);
    content.appendChild(checkbox);
    content.appendChild(body);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.dataset.id = task.id;
    deleteButton.textContent = "Delete";

    item.appendChild(content);
    item.appendChild(deleteButton);
    taskList.appendChild(item);
  });

  updateStats();
}

function updateStats() {
  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;
  stats.textContent = `${activeCount} active • ${completedCount} completed`;
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  render();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value;
  if (!text.trim()) {
    taskInput.focus();
    return;
  }

  tasks.unshift(createTask(text, taskDate.value));
  saveTasks();
  taskForm.reset();
  taskInput.focus();
  render();
});

taskList.addEventListener("change", (event) => {
  if (event.target.matches("input[type='checkbox']")) {
    toggleTask(event.target.dataset.id);
  }
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest(".delete-btn");
  if (button) {
    deleteTask(button.dataset.id);
  }
});

filterSelect.addEventListener("change", (event) => {
  currentFilter = event.target.value;
  render();
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

render();
