const cors = require("cors");

module.exports = cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PATCH"],
  allowedHeaders: ["Content-Type", "Idempotency-Key"],
});
