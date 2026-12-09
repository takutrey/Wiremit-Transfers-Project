const db = require("../models");
const ApiError = require("../utils/api-error");

const getCustomers = async (req, res, next) => {
  try {
    const customers = await db.Customer.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
    });

    return res.status(200).json({ success: true, data: customers });
  } catch (error) {
    return next(error);
  }
};

const getCustomerRecipients = async (req, res, next) => {
  try {
    const customer = await db.Customer.findByPk(req.params.id, {
      attributes: ["id"],
    });
    if (!customer) return next(new ApiError(404, "Customer not found"));

    const recipients = await db.Recipient.findAll({
      where: { customerId: customer.id },
      attributes: ["id", "customerId", "name", "accountNumber"],
      order: [["name", "ASC"]],
    });

    return res.status(200).json({ success: true, data: recipients });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getCustomers, getCustomerRecipients };
