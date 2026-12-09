const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Recipient",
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
      name: { type: DataTypes.STRING(120), allowNull: false },
      accountNumber: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: "account_number",
      },
    },
    { tableName: "recipients", underscored: true },
  );
