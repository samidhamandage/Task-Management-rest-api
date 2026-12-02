const express = require("express");
const {
  getTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

const router = express.Router();

// Collection routes: /tasks
router.get("/", getTasks);
router.post("/", addTask);

// Item routes: /tasks/:id
router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
