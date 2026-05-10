// State
let token = localStorage.getItem("token") || "";
let currentMode = "login"; // login or register
let allTasks = [];
let currentFilter = "all";
let searchQuery = "";
let editingTaskId = null;

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  if (token) {
    showMainContent();
    getTasks();
  } else {
    showAuthSection();
  }
});

// ============= AUTH SECTION =============

function showAuthSection() {
  document.getElementById("authSection").classList.remove("hidden");
  document.getElementById("mainContent").classList.add("hidden");
  document.getElementById("logoutBtn").classList.add("hidden");
  currentMode = "login";
  showLoginForm();
}

function showMainContent() {
  document.getElementById("authSection").classList.add("hidden");
  document.getElementById("mainContent").classList.remove("hidden");
  document.getElementById("logoutBtn").classList.remove("hidden");
}

function showLoginForm() {
  document.getElementById("formTitle").textContent = "Login";
  document.getElementById("authForm").style.display = "block";
  document.getElementById("registerForm").style.display = "none";
  document.getElementById("toggleText").innerHTML = 'Don\'t have an account? <button onclick="switchToRegister()">Register</button>';
  currentMode = "login";
}

function showRegisterForm() {
  document.getElementById("formTitle").textContent = "Register";
  document.getElementById("authForm").style.display = "none";
  document.getElementById("registerForm").style.display = "block";
  document.getElementById("toggleText").innerHTML = 'Already have an account? <button onclick="switchToLogin()">Login</button>';
  currentMode = "register";
}

function switchToRegister() {
  showRegisterForm();
}

function switchToLogin() {
  showLoginForm();
}

// LOGIN
async function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    showAlert("Please enter email and password", "error");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showAlert(data.message || "Login failed", "error");
      return;
    }

    token = data.token;
    localStorage.setItem("token", token);
    showAlert("Login successful!", "success");

    document.getElementById("email").value = "";
    document.getElementById("password").value = "";

    setTimeout(() => {
      showMainContent();
      getTasks();
    }, 500);
  } catch (error) {
    console.error("Login error:", error);
    showAlert("Network error. Please try again.", "error");
  }
}

// REGISTER
async function register() {
  const email = document.getElementById("regEmail").value.trim();
  const password = document.getElementById("regPassword").value.trim();
  const confirmPassword = document.getElementById("regConfirmPassword").value.trim();

  if (!email || !password || !confirmPassword) {
    showAlert("Please fill in all fields", "error");
    return;
  }

  if (password !== confirmPassword) {
    showAlert("Passwords do not match", "error");
    return;
  }

  if (password.length < 6) {
    showAlert("Password must be at least 6 characters", "error");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showAlert(data.message || "Registration failed", "error");
      return;
    }

    showAlert("Registration successful! Please login.", "success");

    document.getElementById("regEmail").value = "";
    document.getElementById("regPassword").value = "";
    document.getElementById("regConfirmPassword").value = "";

    setTimeout(() => {
      switchToLogin();
    }, 500);
  } catch (error) {
    console.error("Register error:", error);
    showAlert("Network error. Please try again.", "error");
  }
}

// LOGOUT
function logout() {
  token = "";
  localStorage.removeItem("token");
  document.getElementById("taskInput").value = "";
  document.getElementById("dueDateInput").value = "";
  document.getElementById("searchInput").value = "";
  editingTaskId = null;
  currentFilter = "all";
  searchQuery = "";
  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.toggle("active", button.textContent.toLowerCase() === "all");
  });
  document.getElementById("taskList").innerHTML = "";
  showAlert("Logged out successfully", "info");
  showAuthSection();
}

// ============= TASK OPERATIONS =============

async function getTasks() {
  if (!token) {
    console.error("No token available");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/tasks", {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      }
    });

    if (response.status === 401) {
      logout();
      showAlert("Session expired. Please login again.", "error");
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to fetch tasks");
    }

    const tasks = await response.json();
    console.log("📥 Fetched tasks from API:", tasks);
    allTasks = Array.isArray(tasks) ? tasks : [];
    console.log("✅ Stored tasks in allTasks:", allTasks);
    filterTasks();
  } catch (error) {
    console.error("GET tasks error:", error);
    showAlert("Error loading tasks", "error");
  }
}

async function addTask() {
  const title = document.getElementById("taskInput").value.trim();
  const dueDate = document.getElementById("dueDateInput").value;

  console.log("🔍 Input capture - Title:", title, "DueDate:", dueDate);

  if (!title) {
    showAlert("Please enter a task", "error");
    return;
  }

  if (dueDate && isNaN(new Date(dueDate).getTime())) {
    showAlert("Please select a valid due date", "error");
    return;
  }

  const newTask = {
    title,
    completed: false
  };

  if (dueDate) {
    newTask.dueDate = dueDate;
  }

  console.log("📤 Task to send to API:", JSON.stringify(newTask));

  try {
    const response = await fetch("http://localhost:3000/tasks", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newTask)
    });

    if (response.status === 401) {
      logout();
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to add task");
    }

    const createdTask = await response.json();
    console.log("✅ Task created with dueDate:", createdTask.dueDate);

    document.getElementById("taskInput").value = "";
    document.getElementById("dueDateInput").value = "";
    getTasks();
    showAlert("Task added successfully!", "success");
  } catch (error) {
    console.error("Add task error:", error);
    showAlert("Error adding task", "error");
  }
}

async function deleteTask(taskId) {
  if (!confirm("Are you sure you want to delete this task?")) {
    return;
  }

  try {
    const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
      method: "DELETE",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      }
    });

    if (response.status === 401) {
      logout();
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to delete task");
    }

    getTasks();
    showAlert("Task deleted successfully!", "success");
  } catch (error) {
    console.error("Delete task error:", error);
    showAlert("Error deleting task", "error");
  }
}

async function toggleComplete(taskId, currentStatus) {
  const existingTask = allTasks.find((task) => task.id === taskId || task.id === Number(taskId));
  const updatedTask = existingTask ? {
    ...existingTask,
    completed: !currentStatus
  } : {
    completed: !currentStatus
  };

  console.log("✅ Toggling task - preserving dueDate:", updatedTask.dueDate);

  try {
    const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedTask)
    });

    if (response.status === 401) {
      logout();
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to update task");
    }

    getTasks();
  } catch (error) {
    console.error("Toggle complete error:", error);
    showAlert("Error updating task", "error");
  }
}

function startEdit(taskId) {
  editingTaskId = taskId;
  filterTasks();
}

function cancelEdit() {
  editingTaskId = null;
  filterTasks();
}

async function saveEdit(taskId) {
  const editInput = document.getElementById(`editInput-${taskId}`);
  if (!editInput) {
    showAlert("Unable to save task", "error");
    return;
  }

  const updatedTitle = editInput.value.trim();
  if (!updatedTitle) {
    showAlert("Task title cannot be empty", "error");
    return;
  }

  const existingTask = allTasks.find((task) => task.id === taskId || task.id === Number(taskId));
  const updatedTask = existingTask ? {
    ...existingTask,
    title: updatedTitle
  } : {
    title: updatedTitle
  };

  console.log("📝 Saving edited task - preserving dueDate:", updatedTask.dueDate);

  try {
    const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedTask)
    });

    if (response.status === 401) {
      logout();
      return;
    }

    if (!response.ok) {
      throw new Error("Failed to update task");
    }

    editingTaskId = null;
    getTasks();
    showAlert("Task updated successfully!", "success");
  } catch (error) {
    console.error("Save edit error:", error);
    showAlert("Error saving task", "error");
  }
}

function renderTasks(tasks) {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  if (!tasks || tasks.length === 0) {
    taskList.innerHTML = `
      <div class="empty-state">
        <p>📝 No tasks yet!</p>
        <small>Add a new task to get started</small>
      </div>
    `;
    return;
  }

  tasks.forEach((task) => {
    console.log("🎨 Rendering task:", task.id, "- title:", task.title, "- dueDate:", task.dueDate);
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.className = "task-checkbox";
    checkbox.addEventListener("change", () => toggleComplete(task.id, task.completed));

    const taskContent = document.createElement("div");
    taskContent.className = "task-content";

    if (editingTaskId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.id = `editInput-${task.id}`;
      editInput.className = "edit-input";
      editInput.value = task.title || "";
      taskContent.appendChild(editInput);
    } else {
      const titleSpan = document.createElement("div");
      titleSpan.className = "task-text";
      titleSpan.textContent = task.title || "Untitled task";

      const meta = document.createElement("div");
      meta.className = "task-meta";

      const dueDate = document.createElement("span");
      dueDate.className = "task-date";
      const formattedDate = task.dueDate ? formatDueDate(task.dueDate) : "No due date";
      console.log("📅 Formatted dueDate for task", task.id, ":", formattedDate);
      dueDate.textContent = formattedDate;

      const status = document.createElement("span");
      status.className = `task-status ${task.completed ? "status-completed" : "status-incomplete"}`;
      status.textContent = task.completed ? "Completed" : "Incomplete";

      meta.appendChild(dueDate);
      meta.appendChild(status);
      taskContent.appendChild(titleSpan);
      taskContent.appendChild(meta);
    }

    const actionWrapper = document.createElement("div");
    actionWrapper.className = "task-actions";

    if (editingTaskId === task.id) {
      const saveButton = document.createElement("button");
      saveButton.className = "btn-success";
      saveButton.textContent = "Save";
      saveButton.addEventListener("click", () => saveEdit(task.id));

      const cancelButton = document.createElement("button");
      cancelButton.className = "btn-secondary";
      cancelButton.textContent = "Cancel";
      cancelButton.addEventListener("click", cancelEdit);

      actionWrapper.appendChild(saveButton);
      actionWrapper.appendChild(cancelButton);
    } else {
      const editButton = document.createElement("button");
      editButton.className = "btn-secondary";
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => startEdit(task.id));

      const deleteButton = document.createElement("button");
      deleteButton.className = "btn-danger";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteTask(task.id));

      actionWrapper.appendChild(editButton);
      actionWrapper.appendChild(deleteButton);
    }

    li.appendChild(checkbox);
    li.appendChild(taskContent);
    li.appendChild(actionWrapper);
    taskList.appendChild(li);
  });
}

function filterTasks() {
  const searchLower = searchQuery.trim().toLowerCase();
  let visibleTasks = allTasks.slice();

  if (currentFilter === "completed") {
    visibleTasks = visibleTasks.filter((task) => task.completed === true);
  } else if (currentFilter === "incomplete") {
    visibleTasks = visibleTasks.filter((task) => task.completed === false);
  }

  if (searchLower) {
    visibleTasks = visibleTasks.filter((task) => {
      return task.title && task.title.toLowerCase().includes(searchLower);
    });
  }

  renderTasks(visibleTasks);
}

function searchTasks(query) {
  searchQuery = query || "";
  filterTasks();
}

function setFilter(filter) {
  currentFilter = filter;

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.toggle("active", button.textContent.toLowerCase() === filter);
  });

  filterTasks();
}

function formatDueDate(dateString) {
  console.log("🔄 formatDueDate() called with:", dateString, "type:", typeof dateString);
  
  if (!dateString || dateString.trim() === "") {
    console.log("⚠️  Empty dateString, returning 'No due date'");
    return "No due date";
  }

  try {
    const parts = dateString.split("-");
    if (parts.length !== 3) {
      console.log("❌ Invalid format - expected YYYY-MM-DD, got parts:", parts);
      return "No due date";
    }
    const date = new Date(dateString + "T00:00:00Z");
    console.log("✅ Parsed date:", date, "timestamp:", date.getTime());
    if (isNaN(date.getTime())) {
      console.log("❌ Invalid date timestamp");
      return "No due date";
    }
    const formatted = `Due: ${date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    })}`;
    console.log("✅ Formatted result:", formatted);
    return formatted;
  } catch (error) {
    console.error("Date parsing error:", error, "dateString:", dateString);
    return "No due date";
  }
}

function showAlert(message, type = "info") {
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type}`;
  alertDiv.textContent = message;

  let container;
  if (document.getElementById("authSection").classList.contains("hidden")) {
    container = document.getElementById("mainContent");
  } else {
    container = document.getElementById("authSection");
  }

  if (container) {
    container.insertBefore(alertDiv, container.firstChild);
  } else {
    document.body.insertBefore(alertDiv, document.body.firstChild);
  }

  setTimeout(() => {
    alertDiv.style.animation = "slideIn 0.3s ease reverse";
    setTimeout(() => alertDiv.remove(), 300);
  }, 3000);
}

function escape(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
