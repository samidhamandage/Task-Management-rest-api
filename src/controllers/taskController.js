const {
  getAllTasks,
  findTaskById,
  createTask,
  updateTaskById,
  deleteTaskById,
} = require("../data/tasks");

const ALLOWED_SORT_FIELDS = ["id", "title", "createdAt", "completed"];

/**
 * Create an Error instance with an HTTP statusCode attached.
 */
function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Parse a positive integer query parameter with a default fallback.
 */
function parsePositiveIntQuery(value, paramName, defaultValue) {
  if (value === undefined) {
    return defaultValue;
  }

  const trimmed = String(value).trim();

  if (!/^\d+$/.test(trimmed)) {
    throw createHttpError(
      400,
      `Invalid '${paramName}' query parameter. Must be a positive integer`
    );
  }

  const parsed = Number(trimmed);

  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw createHttpError(
      400,
      `Invalid '${paramName}' query parameter. Must be a positive integer`
    );
  }

  return parsed;
}

/**
 * Parse and validate query parameters for filtering, sorting, and pagination.
 */
function parseTaskQueryOptions(query) {
  let completedFilter;
  if (query.completed !== undefined) {
    const normalized = String(query.completed).trim().toLowerCase();
    if (normalized !== "true" && normalized !== "false") {
      throw createHttpError(
        400,
        "Invalid 'completed' filter. Allowed values: true, false"
      );
    }
    completedFilter = normalized === "true";
  }

  let sortField;
  if (query.sort !== undefined) {
    const normalizedSort = String(query.sort).trim();
    if (!ALLOWED_SORT_FIELDS.includes(normalizedSort)) {
      throw createHttpError(
        400,
        `Invalid 'sort' field. Allowed fields: ${ALLOWED_SORT_FIELDS.join(", ")}`
      );
    }
    sortField = normalizedSort;
  }

  let sortOrder = "asc";
  if (query.order !== undefined) {
    const normalizedOrder = String(query.order).trim().toLowerCase();
    if (normalizedOrder !== "asc" && normalizedOrder !== "desc") {
      throw createHttpError(
        400,
        "Invalid 'order' value. Allowed values: asc, desc"
      );
    }
    sortOrder = normalizedOrder;
    // Default sort field when order is given without sort
    if (!sortField) {
      sortField = "id";
    }
  }

  const page = parsePositiveIntQuery(query.page, "page", 1);
  const limit = parsePositiveIntQuery(query.limit, "limit", 10);

  return { completedFilter, sortField, sortOrder, page, limit };
}

/**
 * Compare two tasks by the requested field and direction.
 */
function compareTasks(a, b, sortField, sortOrder) {
  let comparison = 0;

  if (sortField === "title") {
    comparison = a.title.localeCompare(b.title, undefined, {
      sensitivity: "base",
    });
  } else if (sortField === "createdAt") {
    comparison =
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  } else if (sortField === "completed") {
    comparison = Number(a.completed) - Number(b.completed);
  } else {
    comparison = a.id - b.id;
  }

  return sortOrder === "desc" ? -comparison : comparison;
}

/**
 * Validate and parse a route parameter task ID into a positive integer.
 */
function parseTaskId(idParam) {
  if (!/^\d+$/.test(idParam)) {
    throw createHttpError(400, "Invalid task ID. ID must be a positive integer");
  }

  const parsedId = Number(idParam);

  if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
    throw createHttpError(400, "Invalid task ID. ID must be a positive integer");
  }

  return parsedId;
}

/**
 * Validate required string field (present, string type, non-empty after trim).
 */
function validateRequiredString(value, fieldName) {
  if (value === undefined || value === null) {
    throw createHttpError(400, `${fieldName} is required`);
  }

  if (typeof value !== "string") {
    throw createHttpError(400, `${fieldName} must be a string`);
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    throw createHttpError(400, `${fieldName} cannot be empty`);
  }

  return trimmed;
}

/**
 * Validate request body for creating or updating a task.
 */
function validateTaskPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "Request body must be a valid JSON object");
  }

  const title = validateRequiredString(body.title, "Title");
  const description = validateRequiredString(body.description, "Description");

  let completed;
  if (body.completed !== undefined) {
    if (typeof body.completed !== "boolean") {
      throw createHttpError(400, "Completed must be a boolean (true or false)");
    }
    completed = body.completed;
  }

  return { title, description, completed };
}

/**
 * GET /tasks
 * Retrieve tasks with optional filtering, sorting, and pagination.
 */
function getTasks(req, res, next) {
  try {
    const { completedFilter, sortField, sortOrder, page, limit } =
      parseTaskQueryOptions(req.query);

    let result = getAllTasks();

    // 1. Filter by completion status if requested
    if (completedFilter !== undefined) {
      result = result.filter((task) => task.completed === completedFilter);
    }

    // 2. Sort a copy of the filtered list if requested
    if (sortField) {
      result = [...result].sort((a, b) =>
        compareTasks(a, b, sortField, sortOrder)
      );
    }

    // 3. Apply pagination
    const totalTasks = result.length;
    const totalPages = Math.ceil(totalTasks / limit);
    const startIndex = (page - 1) * limit;
    const paginatedTasks = result.slice(startIndex, startIndex + limit);

    return res.status(200).json({
      success: true,
      message: "Tasks retrieved successfully",
      data: paginatedTasks,
      pagination: {
        currentPage: page,
        limit,
        totalTasks,
        totalPages,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /tasks/:id
 * Retrieve a single task by ID.
 */
function getTaskById(req, res, next) {
  try {
    const taskId = parseTaskId(req.params.id);
    const task = findTaskById(taskId);

    if (!task) {
      return next(createHttpError(404, "Task not found"));
    }

    return res.status(200).json({
      success: true,
      message: "Task retrieved successfully",
      data: task,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /tasks
 * Create a new task.
 */
function addTask(req, res, next) {
  try {
    const { title, description } = validateTaskPayload(req.body);
    const newTask = createTask({ title, description });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: newTask,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PUT /tasks/:id
 * Update an existing task by ID.
 */
function updateTask(req, res, next) {
  try {
    const taskId = parseTaskId(req.params.id);
    const existingTask = findTaskById(taskId);

    if (!existingTask) {
      return next(createHttpError(404, "Task not found"));
    }

    const { title, description, completed } = validateTaskPayload(req.body);
    const updatedTask = updateTaskById(taskId, { title, description, completed });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * DELETE /tasks/:id
 * Delete a task by ID.
 */
function deleteTask(req, res, next) {
  try {
    const taskId = parseTaskId(req.params.id);
    const deletedTask = deleteTaskById(taskId);

    if (!deletedTask) {
      return next(createHttpError(404, "Task not found"));
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: deletedTask,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,
};
