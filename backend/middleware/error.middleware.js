const {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ConnectionError,
} = require("sequelize");

module.exports = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (error instanceof UniqueConstraintError) {
    statusCode = 409;
    message = "A resource with these details already exists";
  } else if (error instanceof ForeignKeyConstraintError) {
    statusCode = 400;
    message = "Referenced resource does not exist";
  } else if (error instanceof ConnectionError) {
    statusCode = 503;
    message = "Database unavailable";
  }

  if (statusCode >= 500 && process.env.NODE_ENV === "production")
    message = "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    statusCode,
    ...(error.details ? { details: error.details } : {}),
  });
};
