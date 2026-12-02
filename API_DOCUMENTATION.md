# API Documentation — Osumare Task Management REST API

- **Base URL**: `http://localhost:5000`
- **Content-Type**: `application/json`

---

## Data Model

Every task object stored and returned by the API follows this schema:

```json
{
  "id": 1,
  "title": "Complete internship assignment",
  "description": "Build a REST API using Express.js",
  "completed": false,
  "createdAt": "2026-12-02T17:23:00.000Z"
}
```

| Field | Type | Rules |
| :--- | :--- | :--- |
| `id` | `number` | Auto-generated positive integer; unique and immutable |
| `title` | `string` | Required, trimmed, non-empty |
| `description` | `string` | Required, trimmed, non-empty |
| `completed` | `boolean` | Defaults to `false` on creation; updatable via `PUT` |
| `createdAt` | `string` | ISO 8601 UTC timestamp generated automatically; immutable |

---

## Endpoints

### 1. API Health Check

- **Method**: `GET`
- **URL**: `/`
- **Description**: Verifies that the server is running and lists the available task endpoints.

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Welcome to Osumare Task Management REST API",
  "endpoints": {
    "getAllTasks": "GET /tasks",
    "getTaskById": "GET /tasks/:id",
    "createTask": "POST /tasks",
    "updateTask": "PUT /tasks/:id",
    "deleteTask": "DELETE /tasks/:id"
  }
}
```

---

### 2. Retrieve All Tasks

- **Method**: `GET`
- **URL**: `/tasks`
- **Description**: Retrieves all tasks from the in-memory store. Supports optional filtering, sorting, and pagination via query parameters.

#### Query Parameters (Optional)

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `page` | positive integer | `1` | Page number to retrieve |
| `limit` | positive integer | `10` | Number of tasks per page |
| `completed` | `"true"` \| `"false"` | — | Filter tasks by completion status |
| `sort` | `"id"` \| `"title"` \| `"createdAt"` \| `"completed"` | — | Field to sort results by |
| `order` | `"asc"` \| `"desc"` | `"asc"` | Sort direction (defaults `sort` to `"id"` if omitted) |

**Example Request:**

```text
GET /tasks?completed=false&sort=title&order=asc&page=1&limit=5
```

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Learn Node.js",
      "description": "Understand Express.js and REST APIs",
      "completed": false,
      "createdAt": "2026-12-02T17:23:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "limit": 5,
    "totalTasks": 1,
    "totalPages": 1
  }
}
```

**Success Response When Empty (`200 OK`):**

```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "data": [],
  "pagination": {
    "currentPage": 1,
    "limit": 10,
    "totalTasks": 0,
    "totalPages": 0
  }
}
```

**Error Response (`400 Bad Request` — Invalid Query Parameter):**

```json
{
  "success": false,
  "message": "Invalid 'page' query parameter. Must be a positive integer"
}
```

---

### 3. Retrieve a Single Task

- **Method**: `GET`
- **URL**: `/tasks/:id`
- **Description**: Retrieves a single task by its unique numeric ID.

#### Path Parameters

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `id` | positive integer | Unique ID of the task |

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Task retrieved successfully",
  "data": {
    "id": 1,
    "title": "Learn Node.js",
    "description": "Understand Express.js and REST APIs",
    "completed": false,
    "createdAt": "2026-12-02T17:23:00.000Z"
  }
}
```

**Error Response (`400 Bad Request` — Invalid ID):**

```json
{
  "success": false,
  "message": "Invalid task ID. ID must be a positive integer"
}
```

**Error Response (`404 Not Found` — Task Does Not Exist):**

```json
{
  "success": false,
  "message": "Task not found"
}
```

---

### 4. Create a New Task

- **Method**: `POST`
- **URL**: `/tasks`
- **Description**: Validates the request body, trims whitespace, generates a unique `id` and `createdAt`, sets `completed` to `false`, and stores the new task in memory.

#### Request Body

```json
{
  "title": "Learn Node.js",
  "description": "Understand Express.js and REST APIs"
}
```

**Success Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Learn Node.js",
    "description": "Understand Express.js and REST APIs",
    "completed": false,
    "createdAt": "2026-12-02T17:23:00.000Z"
  }
}
```

**Error Responses (`400 Bad Request`):**

- Missing `title`: `{ "success": false, "message": "Title is required" }`
- Missing `description`: `{ "success": false, "message": "Description is required" }`
- Empty `title`: `{ "success": false, "message": "Title cannot be empty" }`
- Empty `description`: `{ "success": false, "message": "Description cannot be empty" }`
- Malformed JSON: `{ "success": false, "message": "Invalid JSON format in request body" }`

---

### 5. Update an Existing Task

- **Method**: `PUT`
- **URL**: `/tasks/:id`
- **Description**: Updates `title`, `description`, and optionally `completed` for an existing task while preserving `id` and `createdAt`.

#### Path Parameters

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `id` | positive integer | Unique ID of the task to update |

#### Request Body

```json
{
  "title": "Learn Express.js",
  "description": "Complete CRUD operations",
  "completed": true
}
```

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": 1,
    "title": "Learn Express.js",
    "description": "Complete CRUD operations",
    "completed": true,
    "createdAt": "2026-12-02T17:23:00.000Z"
  }
}
```

**Error Responses:**

- `400 Bad Request` (Invalid ID, missing/empty `title` or `description`, or non-boolean `completed`):
  ```json
  {
    "success": false,
    "message": "Completed must be a boolean (true or false)"
  }
  ```
- `404 Not Found`:
  ```json
  {
    "success": false,
    "message": "Task not found"
  }
  ```

---

### 6. Delete a Task

- **Method**: `DELETE`
- **URL**: `/tasks/:id`
- **Description**: Removes an existing task from the in-memory array.

#### Path Parameters

| Parameter | Type | Description |
| :--- | :--- | :--- |
| `id` | positive integer | Unique ID of the task to delete |

**Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": 1,
    "title": "Learn Express.js",
    "description": "Complete CRUD operations",
    "completed": true,
    "createdAt": "2026-12-02T17:23:00.000Z"
  }
}
```

**Error Responses:**

- `400 Bad Request`: `{ "success": false, "message": "Invalid task ID. ID must be a positive integer" }`
- `404 Not Found`: `{ "success": false, "message": "Task not found" }`

---

### 7. Unknown Route Handling

Any request to an undefined path or unsupported method returns `404 Not Found`:

```json
{
  "success": false,
  "message": "Route not found: GET /unknown-route"
}
```
