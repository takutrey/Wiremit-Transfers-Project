require("dotenv").config();

const express = require("express");

const db = require("./models");
const corsMiddleware = require("./config/cors");
const notFound = require("./middleware/not-found.middleware");
const errorHandler = require("./middleware/error.middleware");
const transfers = require("./routes/transfer.routes");

const app = express();

// ── Global middleware ────────────────────────────────────────────

app.use(corsMiddleware);
app.use(express.json());

// ── Health check ─────────────────────────────────────────────────

app.get("/health", async (req, res, next) => {
  try {
    await db.sequelize.authenticate();
    return res.status(200).json({ status: "ok" });
  } catch (error) {
    return next(error);
  }
});

app.use(transfers);

app.use(notFound);
app.use(errorHandler);

// ── Start server ─────────────────────────────────────────────────

const startServer = async () => {
  try {
    await db.sequelize.authenticate();

    console.log("Database connection successful");

    const port = process.env.APP_PORT || 5000;

    app.listen(port, () => {
      console.log(`Wiremit Transfers API running on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Failed to start Wiremit Transfers:", error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
