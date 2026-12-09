const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Customer",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(254), allowNull: false, unique: true },
    },
    { tableName: "customers", underscored: true },
  );
