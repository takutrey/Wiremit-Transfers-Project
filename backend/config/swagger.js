const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Wiremit Transfers API",
      version: "1.0.0",
      description: "API for creating and managing Wiremit transfers",
    },
    servers: [{ url: "http://localhost:5000" }],
  },
  apis: ["./src/routes/*.js"],
};

module.exports = swaggerJsdoc(options);
