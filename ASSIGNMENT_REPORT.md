# Assignment Report — Task Management REST API

**Organization**: Osumare Marketing Solutions Pvt. Ltd.  
**Role**: Backend Development Internship Assignment  
**Tech Stack**: Node.js, Express.js, JavaScript (CommonJS), Postman

---

## 1. Problem Statement

Design and build a reliable, well-structured Task Management REST API using Node.js and Express.js without any external database. The API must support all five core CRUD endpoints (`GET /tasks`, `GET /tasks/:id`, `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id`), enforce strict input validation, return consistent JSON responses with accurate HTTP status codes, handle unexpected errors safely, and provide bonus query capabilities (pagination, filtering, sorting).

---

## 2. Project Approach

The project was built incrementally in phases:

1. **Architecture Setup**: Separated concerns into server startup (`server.js`), Express app configuration (`src/app.js`), routing (`src/routes/taskRoutes.js`), business logic (`src/controllers/taskController.js`), data storage (`src/data/tasks.js`), and error middleware (`src/middleware/notFound.js`, `src/middleware/errorHandler.js`).
2. **Core CRUD Implementation**: Built and verified the five mandatory endpoints first.
3. **Validation & Error Handling**: Added strict checks for missing/empty fields, invalid IDs, non-boolean `completed` values, malformed JSON bodies, unknown routes, and unexpected errors.
4. **Bonus Features**: Extended `GET /tasks` with validated filtering, sorting, and pagination.
5. **Verification & Documentation**: Verified all endpoints against a running server and produced a Postman collection plus complete documentation.

---

## 3. System Architecture

The request lifecycle follows a layered Express middleware pipeline:

```text
Client (Postman / curl)
   │
   ▼
server.js (HTTP listener on port 5000)
   │
   ▼
src/app.js
   ├── express.json()        ──► Parses JSON body (throws SyntaxError if malformed)
   ├── /tasks router         ──► src/routes/taskRoutes.js
   │                                └──► src/controllers/taskController.js
   │                                        └──► src/data/tasks.js (In-memory store)
   ├── notFound middleware   ──► Catches unmatched routes (404)
   └── errorHandler          ──► Formats all errors into { success: false, message }
```

This separation keeps routes declarative, controllers focused on HTTP request/response logic, and data access isolated from HTTP concerns.

---

## 4. Data Storage Approach

Tasks are stored in an in-memory JavaScript array inside `src/data/tasks.js`:

- `const tasks = [];` holds active task objects.
- `let nextId = 1;` tracks the next available task ID.
- On creation, `id` is assigned via `nextId++`. Because `nextId` only increments and is never decremented or computed from `tasks.length + 1`, deleting a task will never cause a duplicate ID on future insertions.
- `getAllTasks()` returns a shallow copy (`[...tasks]`) so read operations do not accidentally mutate the internal array.

---

## 5. CRUD Algorithm

- **Create (`POST /tasks`)**: Validate `title` and `description`, trim whitespace, assign `id: nextId++`, `completed: false`, and `createdAt: new Date().toISOString()`, append to `tasks`, and return `201 Created`.
- **Read All (`GET /tasks`)**: Retrieve `[...tasks]`, apply optional filtering, sorting, and pagination, and return `200 OK` with `data` and `pagination` metadata.
- **Read One (`GET /tasks/:id`)**: Parse `:id` strictly as a positive integer, search `tasks` with `.find()`, return `404` if absent or `200 OK` if found.
- **Update (`PUT /tasks/:id`)**: Validate `:id`, verify task exists (`404` if not), validate request payload, update `title`, `description`, and optional `completed`, while keeping `id` and `createdAt` unchanged, and return `200 OK`.
- **Delete (`DELETE /tasks/:id`)**: Validate `:id`, locate index via `.findIndex()`, return `404` if `-1`, remove element via `.splice(index, 1)`, and return `200 OK`.

---

## 6. Validation Logic

Validation is handled by small, reusable helper functions in `src/controllers/taskController.js`:

- **Task ID (`parseTaskId`)**: Uses `/^\d+$/` plus `Number.isSafeInteger` and `> 0`. This avoids the JavaScript pitfall where `parseInt("12abc", 10)` would silently return `12`; `"12abc"` is rejected with `400 Bad Request`.
- **String Fields (`validateRequiredString`)**: Ensures `title` and `description` are not `undefined`/`null`, are of type `string`, and have non-zero length after `.trim()`.
- **Boolean Field (`completed`)**: Checks `typeof body.completed === "boolean"` whenever `completed` is provided, rejecting strings like `"true"` or numbers like `1`.
- **JSON Object Check**: Rejects arrays or primitive request bodies with `400 Bad Request`.

---

## 7. Error Handling Approach

All operational errors (such as `400` validation errors and `404` not-found errors) attach a `statusCode` property to an `Error` object via `createHttpError(statusCode, message)` and forward it to `next(error)`.

`src/middleware/errorHandler.js` processes every error in one central place:

1. If `err instanceof SyntaxError && err.status === 400 && "body" in err`, it returns `400` with `"Invalid JSON format in request body"`.
2. If `statusCode < 500`, it returns that status code and `err.message`.
3. If `statusCode >= 500`, it logs the error internally and returns `500` with a safe generic message (`"Internal server error"`), never exposing stack traces to the client.

---

## 8. Pagination, Sorting, and Filtering Algorithms

In `GET /tasks`, query parameters are validated first (`parseTaskQueryOptions`) and applied in a deterministic pipeline:

1. **Filtering**: If `completed` is `"true"` or `"false"`, filter tasks where `task.completed === (completed === "true")`. Any other value returns `400 Bad Request`.
2. **Sorting**: If `sort` is specified (must be in `["id", "title", "createdAt", "completed"]`), sort a shallow copy of the filtered array using `compareTasks`:
   - `title`: Case-insensitive comparison via `localeCompare(..., { sensitivity: "base" })`.
   - `createdAt`: Timestamp comparison via `new Date(...).getTime()`.
   - `completed` / `id`: Numeric comparison.
   - Negate comparison when `order === "desc"`.
3. **Pagination**: Compute `totalTasks = result.length`, `totalPages = Math.ceil(totalTasks / limit)`, `startIndex = (page - 1) * limit`, and slice `result.slice(startIndex, startIndex + limit)`.

Applying **Filter → Sort → Paginate** guarantees accurate `totalTasks` and `totalPages` counts for filtered queries and consistent page boundaries.

---

## 9. Testing Methodology

1. **Syntax Check**: Verified entry point syntax with `node --check server.js`.
2. **Automated Live HTTP Verification**: Started the Express server on `http://localhost:5000` and executed automated HTTP `fetch` assertions covering:
   - All 5 CRUD endpoints (including whitespace trimming, default `completed: false`, auto-generated `createdAt`, immutable `id`/`createdAt` on update, and non-reused IDs after deletion).
   - All 10 validation and error-handling scenarios (missing/empty fields, invalid IDs, non-existent tasks, invalid `completed` type, malformed JSON, unknown routes).
   - Bonus features (pagination boundaries, `completed` filter, ascending/descending sorting, combined filter+sort+pagination, and invalid query parameters).
3. **Postman Collection**: Packaged all mandatory, error-handling, and bonus requests with Postman test scripts into `postman/Osumare_Tasks_API.postman_collection.json`.

---

## 10. Limitations of In-Memory Storage

- **Volatility**: Data resides purely in RAM; stopping or restarting Node.js erases all tasks.
- **Scalability**: Cannot scale horizontally across multiple Node processes without a shared external store (like PostgreSQL, MongoDB, or Redis).
- **Memory Bounds**: Unbounded task creation grows process memory until restarted.

---

## 11. Conclusion

The Task Management REST API fulfills all mandatory CRUD requirements, validation rules, centralized error handling, bonus query features, Postman test coverage, and documentation standards. Its modular Express architecture keeps the code easy to read, explain, and extend with a persistent database in the future.
