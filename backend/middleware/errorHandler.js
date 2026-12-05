export function errorHandler(error, req, res, next) {
  console.error(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || "An unexpected server error occurred.";

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(" ");
  }

  if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyPattern || {})[0] || "field";
    message = `A record with this ${field} already exists.`;
  }

  if (error.name === "CastError") {
    statusCode = 404;
    message = "The requested record could not be found.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
