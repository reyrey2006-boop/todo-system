
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");

const authMiddleware = require("./middleware/authMiddleware");
const authRoutes = require("./routes/authRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use(authRoutes);

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Test route
app.get("/test", (req, res) => {
  res.send("Server OK");
});

// Serve index.html for root path (SPA routing)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

// GET all tasks for logged-in user
app.get("/tasks", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const response = await axios.get("http://localhost:3001/tasks");
    
    // Filter tasks by userId
    const userTasks = response.data.filter(task => task.userId === userId);
    res.json(userTasks);
  } catch (error) {
    console.error("GET tasks error:", error.message);
    res.status(500).json({ error: "Error fetching tasks" });
  }
});

// POST new task
app.post("/tasks", authMiddleware, async (req, res) => {
  try {
    const { title, dueDate } = req.body;
    const userId = req.user.id;

    if (!title || title.trim() === "") {
      return res.status(400).json({ error: "Title is required" });
    }

    const newTask = {
      title,
      completed: false,
      userId
    };

    if (dueDate) {
      newTask.dueDate = dueDate;
    }

    const response = await axios.post("http://localhost:3001/tasks", newTask);
    res.status(201).json(response.data);
  } catch (error) {
    console.error("POST task error:", error.message);
    res.status(500).json({ error: "Error creating task" });
  }
});

// PUT update task
app.put("/tasks/:id", authMiddleware, async (req, res) => {
  try {
    const { title, completed, dueDate } = req.body;
    const taskId = req.params.id;
    const userId = req.user.id;

    const existingResponse = await axios.get(`http://localhost:3001/tasks/${taskId}`);
    const task = existingResponse.data;

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (task.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized task update" });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (completed !== undefined) updateData.completed = completed;
    if (dueDate !== undefined) updateData.dueDate = dueDate;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "No task fields provided" });
    }

    const response = await axios.put(
      `http://localhost:3001/tasks/${taskId}`,
      { ...task, ...updateData }
    );
    res.json(response.data);
  } catch (error) {
    console.error("PUT task error:", error.message);
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(500).json({ error: "Error updating task" });
  }
});

// DELETE task
app.delete("/tasks/:id", authMiddleware, async (req, res) => {
  try {
    const taskId = req.params.id;
    const userId = req.user.id;
    console.log("Deleting task ID:", taskId);

    const existingResponse = await axios.get(`http://localhost:3001/tasks/${taskId}`);
    const task = existingResponse.data;

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    if (task.userId !== userId) {
      return res.status(403).json({ error: "Unauthorized task deletion" });
    }

    const response = await axios.delete(`http://localhost:3001/tasks/${taskId}`);
    res.status(200).json({ message: "Task deleted successfully", data: response.data });
  } catch (error) {
    console.error("DELETE task error:", error.message);
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(500).json({ error: "Error deleting task" });
  }
});

// Start server
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});