const express = require("express");
const taskRoutes = require("./routes/taskRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Root endpoint for quick API status check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Osumare Task Management REST API",
    endpoints: {
      getAllTasks: "GET /tasks",
      getTaskById: "GET /tasks/:id",
      createTask: "POST /tasks",
      updateTask: "PUT /tasks/:id",
      deleteTask: "DELETE /tasks/:id",
    },
  });
});

// Mount task routes
app.use("/tasks", taskRoutes);

// Handle unknown routes and centralized errors
app.use(notFound);
app.use(errorHandler);

module.exports = app;
