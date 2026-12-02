/**
 * In-memory data store for tasks.
 * Data resets whenever the server restarts.
 */

const tasks = [];
let nextId = 1;

/**
 * Return a shallow copy of all tasks in memory.
 */
function getAllTasks() {
  return [...tasks];
}

/**
 * Find a single task by its numeric ID.
 */
function findTaskById(id) {
  return tasks.find((task) => task.id === id) || null;
}

/**
 * Create a new task with a unique incremental ID and store it in memory.
 */
function createTask({ title, description }) {
  const newTask = {
    id: nextId++,
    title,
    description,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  return newTask;
}

/**
 * Update an existing task by ID while preserving id and createdAt.
 */
function updateTaskById(id, { title, description, completed }) {
  const task = findTaskById(id);

  if (!task) {
    return null;
  }

  task.title = title;
  task.description = description;

  if (completed !== undefined) {
    task.completed = completed;
  }

  return task;
}

/**
 * Remove a task by ID and return the deleted task, or null if not found.
 */
function deleteTaskById(id) {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  const [deletedTask] = tasks.splice(index, 1);
  return deletedTask;
}

module.exports = {
  getAllTasks,
  findTaskById,
  createTask,
  updateTaskById,
  deleteTaskById,
};
