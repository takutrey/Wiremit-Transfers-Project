const db = require("../models");
const ApiError = require("../utils/api-error");
const { calculateFee } = require("../utils/fee-calculator");

const createTransfer = async (req, res, next) => {
  const transaction = await db.sequelize.transaction();

  try {
  } catch (error) {}
};
