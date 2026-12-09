require("dotenv").config();

const express = require("express");
const http = require("http");

const db = require("./models");
const swaggerUi = require("swagger-ui-express");
const corsMiddleware = require("./config/cors");
const swaggerSpec = require("./config/swagger");
const notFound = require("./middleware/not-found.middleware");
const errorHandler = require("./middleware/error.middleware");
const transfers = require("./routes/transfer.routes");

const app = express();

// ── Global middleware ────────────────────────────────────────────

app.use(corsMiddleware);
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── Health check ─────────────────────────────────────────────────

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Wiremit Transfers API is running",
    environment: process.env.NODE_ENV,
  });
});

app.use("/api/transfers", transfers);

app.use(notFound);
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────────────

const startServer = async () => {
  try {
    await db.sequelize.authenticate();

    console.log("Database connection successful");

    const port = process.env.APP_PORT;

    app.listen(port, () => {
      console.log(`Wiremit Transfers API running on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);

      if (process.env.NODE_ENV !== "production") {
        console.log(`API documentation: http://localhost:${port}/api-docs`);
      }
    });
  } catch (error) {
    console.error("Failed to start Wiremit Transfers:", error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
