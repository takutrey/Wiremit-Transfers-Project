const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Transfer",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      customerId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "customer_id",
      },
      recipientId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: "recipient_id",
      },
      amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      fee: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      total: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
      status: {
        type: DataTypes.ENUM("PENDING", "PAID", "FAILED", "CANCELLED"),
        allowNull: false,
        defaultValue: "PENDING",
      },
      idempotencyKey: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: "idempotency_key",
      },
    },
    {
      tableName: "transfers",
      underscored: true,
      indexes: [
        { unique: true, fields: ["customer_id", "idempotency_key"] },
        { fields: ["customer_id", "created_at"] },
        { fields: ["status", "created_at"] },
      ],
    },
  );
