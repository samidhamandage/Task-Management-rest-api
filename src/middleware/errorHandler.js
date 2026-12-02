/**
 * Centralized error-handling middleware.
 * Formats all operational, JSON-parsing, and unexpected errors consistently.
 */
function errorHandler(err, req, res, next) {
  // Handle malformed JSON payloads thrown by express.json()
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format in request body",
    });
  }

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  // Log unexpected errors on the server without leaking internals to the client
  if (isServerError) {
    console.error("Unexpected server error:", err.message);
  }

  const message = isServerError
    ? "Internal server error"
    : err.message || "Bad request";

  return res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
