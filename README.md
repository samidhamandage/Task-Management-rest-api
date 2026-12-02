# Osumare Task Management REST API

A clean, beginner-friendly RESTful API for managing tasks, built with **Node.js** and **Express.js** using an in-memory data store for the **Osumare Marketing Solutions Pvt. Ltd.** Backend Development Internship Assignment.

---

## Project Objectives

- Build a RESTful API supporting full CRUD (Create, Read, Update, Delete) operations on tasks.
- Store task records in memory using JavaScript data structures (no external database).
- Enforce strict request validation and centralized error handling with consistent JSON responses.
- Implement optional query features: **pagination**, **filtering**, and **sorting**.
- Provide complete documentation and a ready-to-import Postman collection for testing.

---

## Technologies Used

- **Node.js** (JavaScript runtime)
- **Express.js** (`^4.21.2`) — Web framework for routing and middleware
- **Nodemon** (`^3.1.9`, devDependency) — Auto-restarts the server during development
- **Postman** — API testing and collection runner
- **Git & GitHub** — Version control

---

## Folder Structure

```text
osumare-task-management-api/
│
├── src/
│   ├── controllers/
│   │   └── taskController.js      # Request handlers, validation, pagination, filtering, sorting
│   │
│   ├── routes/
│   │   └── taskRoutes.js          # Express router mapping /tasks endpoints to controller functions
│   │
│   ├── data/
│   │   └── tasks.js               # In-memory task array, incremental ID generator, store helpers
│   │
│   ├── middleware/
│   │   ├── errorHandler.js        # Centralized error-handling middleware
│   │   └── notFound.js            # 404 handler for unknown routes
│   │
│   └── app.js                     # Express application setup and middleware wiring
│
├── postman/
│   └── Osumare_Tasks_API.postman_collection.json
│
├── server.js                      # Application entry point (starts HTTP server)
├── package.json
├── .gitignore
├── README.md
├── API_DOCUMENTATION.md
└── ASSIGNMENT_REPORT.md
```

---

## Installation & Running the Server

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Run in development mode (with Nodemon):**

   ```bash
   npm run dev
   ```

3. **Run in production/standard mode:**

   ```bash
   npm start
   ```

4. **Server URL:**

   ```text
   http://localhost:5000
   ```

   *(You can override the port by setting the `PORT` environment variable.)*

---

## API Endpoints Summary

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | API health check and endpoint overview | `200 OK` |
| `GET` | `/tasks` | Retrieve all tasks (supports pagination, filtering, sorting) | `200 OK` |
| `GET` | `/tasks/:id` | Retrieve a specific task by ID | `200 OK` |
| `POST` | `/tasks` | Create a new task | `201 Created` |
| `PUT` | `/tasks/:id` | Update an existing task by ID | `200 OK` |
| `DELETE` | `/tasks/:id` | Delete a task by ID | `200 OK` |

---

## Sample Requests & Responses

### Create a Task (`POST /tasks`)

**Request Body:**

```json
{
  "title": "Learn Node.js",
  "description": "Understand Express.js and REST APIs"
}
```

**Response (`201 Created`):**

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

### Get All Tasks (`GET /tasks`)

**Response (`200 OK`):**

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
    "limit": 10,
    "totalTasks": 1,
    "totalPages": 1
  }
}
```

### Update a Task (`PUT /tasks/1`)

**Request Body:**

```json
{
  "title": "Learn Express.js",
  "description": "Complete CRUD operations",
  "completed": true
}
```

**Response (`200 OK`):**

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

### Delete a Task (`DELETE /tasks/1`)

**Response (`200 OK`):**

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

---

## HTTP Status Codes Used

- `200 OK`: Successful retrieval, update, or deletion.
- `201 Created`: New task successfully created.
- `400 Bad Request`: Validation failure, invalid ID format, invalid query parameter, or malformed JSON body.
- `404 Not Found`: Task ID does not exist or route is undefined.
- `500 Internal Server Error`: Unexpected server failure.

---

## Error Handling

All errors are routed through the centralized `errorHandler` middleware in `src/middleware/errorHandler.js` and return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Title is required"
}
```

- **Malformed JSON**: Caught when `express.json()` emits a `SyntaxError` with `status === 400`, returning `400 Bad Request`.
- **Unknown Routes**: Caught by `src/middleware/notFound.js`, returning `404 Not Found`.
- **Unexpected Errors**: Logged on the server without exposing internal stack traces to API clients.

---

## Bonus Features (`GET /tasks`)

1. **Pagination**: `GET /tasks?page=1&limit=5` (defaults: `page=1`, `limit=10`).
2. **Filtering**: `GET /tasks?completed=true` or `GET /tasks?completed=false`.
3. **Sorting**: `GET /tasks?sort=title&order=asc` (supported `sort` fields: `id`, `title`, `createdAt`, `completed`; `order`: `asc` or `desc`).
4. **Combined Usage**: `GET /tasks?completed=false&sort=title&order=asc&page=1&limit=5` applies filtering first, then sorting, and finally pagination.

---

## Testing with Postman

1. Start the server using `npm run dev` or `npm start`.
2. Open **Postman** and click **Import**.
3. Select `postman/Osumare_Tasks_API.postman_collection.json`.
4. Ensure the collection variable `baseUrl` is set to `http://localhost:5000`.
5. Run requests individually or use the **Collection Runner** to execute all 15+ test cases and automated test assertions.
   - Note: Run **Create a new task** before **Get a task by ID** / **Update** / **Delete** when starting from an empty in-memory store.

---

## Project Limitations

- **No Persistence**: Tasks are stored in an in-memory JavaScript array; restarting the server clears all stored tasks.
- **Single-Process Only**: In-memory storage cannot be shared across multiple server instances or load-balanced workers.
- **No Authentication**: Endpoints are open without user accounts or authorization tokens (per assignment guidelines).

For detailed endpoint references, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md). For architecture and algorithm details, see [ASSIGNMENT_REPORT.md](ASSIGNMENT_REPORT.md).
