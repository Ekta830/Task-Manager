// QuickTask: a small task manager using basic JavaScript.

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const filterButtons = document.querySelectorAll(".filter");

let tasks = JSON.parse(localStorage.getItem("quicktask-tasks")) || [];
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("quicktask-tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item ${task.completed ? "done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const name = document.createElement("span");
    name.className = "task-text";
    name.textContent = task.name;

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = task.priority;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.name}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, name, priority, deleteButton);
    taskList.appendChild(item);
  });

  emptyMessage.hidden = visibleTasks.length > 0;
  updateSummary();
}

function updateSummary() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const pending = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("totalCount").textContent = total;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("progressLabel").textContent = `${percentage}% completed`;
  document.getElementById("progressBar").style.width = `${percentage}%`;
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = taskInput.value.trim();

  if (name === "") {
    alert("Please enter a task name.");
    return;
  }

  tasks.push({
    id: Date.now(),
    name: name,
    priority: priorityInput.value,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  priorityInput.value = "Medium";
  taskInput.focus();
  renderTasks();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

document.getElementById("clearCompleted").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

// Show today's date in the header.
const today = new Date();
document.getElementById("dayName").textContent =
  today.toLocaleDateString("en-IN", { weekday: "long" });
document.getElementById("todayDate").textContent =
  today.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

renderTasks();