const { UniqueConstraintError } = require("sequelize");
const db = require("../models");
const ApiError = require("../utils/api-error");
const { calculateFee } = require("../utils/fee-calculator");
const Transfer = db.Transfer;
const Customer = db.Customer;
const Recipient = db.Recipient;

const normalizeTransfer = (transfer) => {
  const value = transfer.toJSON ? transfer.toJSON() : transfer;
  const publicValue = { ...value };
  delete publicValue.idempotencyKey;
  return {
    ...publicValue,
    amount: Number(publicValue.amount),
    fee: Number(publicValue.fee),
    total: Number(publicValue.total),
  };
};

const createTransfer = async (req, res, next) => {
  const idempotencyKey = req.headers["idempotency-key"].trim();
  const transaction = await db.sequelize.transaction();

  try {
    const { customerId, recipientId, amount } = req.body;
    const customer = await Customer.findByPk(customerId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!customer) {
      await transaction.rollback();
      return next(new ApiError(404, "Customer not found"));
    }

    const recipient = await Recipient.findOne({
      where: { id: recipientId, customerId },
      transaction,
    });

    if (!recipient) {
      await transaction.rollback();
      return next(
        new ApiError(
          404,
          "Recipient not found or does not belong to the customer",
        ),
      );
    }

    const existing = await Transfer.findOne({
      where: { customerId, idempotencyKey },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (existing) {
      if (
        existing.recipientId.toLowerCase() !== recipientId.toLowerCase() ||
        Number(existing.amount) !== amount
      ) {
        await transaction.rollback();
        return next(
          new ApiError(
            409,
            "Idempotency key has already been used with different transfer details",
          ),
        );
      }

      await transaction.commit();
      return res
        .status(201)
        .json({ success: true, data: normalizeTransfer(existing) });
    }

    let fee;
    try {
      fee = calculateFee(amount);
    } catch (error) {
      await transaction.rollback();
      return next(new ApiError(400, error.message));
    }

    const transfer = await Transfer.create(
      {
        customerId,
        recipientId,
        amount: fee.amount,
        fee: fee.fee,
        total: fee.total,
        status: "PENDING",
        idempotencyKey,
      },
      { transaction },
    );

    await transaction.commit();
    return res
      .status(201)
      .json({ success: true, data: normalizeTransfer(transfer) });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();

    if (error instanceof UniqueConstraintError) {
      try {
        const existing = await Transfer.findOne({
          where: {
            customerId: req.body.customerId,
            idempotencyKey,
          },
        });

        if (existing) {
          if (
            existing.recipientId.toLowerCase() !==
              req.body.recipientId.toLowerCase() ||
            Number(existing.amount) !== req.body.amount
          ) {
            return next(
              new ApiError(
                409,
                "Idempotency key has already been used with different transfer details",
              ),
            );
          }

          return res
            .status(201)
            .json({ success: true, data: normalizeTransfer(existing) });
        }
      } catch (lookupError) {
        return next(lookupError);
      }
    }

    return next(error);
  }
};

const getTransfer = async (req, res, next) => {
  try {
    const transfer = await Transfer.findByPk(req.params.id);
    if (!transfer) return next(new ApiError(404, "Transfer not found"));

    return res
      .status(200)
      .json({ success: true, data: normalizeTransfer(transfer) });
  } catch (error) {
    return next(error);
  }
};

const cancelTransfer = async (req, res, next) => {
  const transaction = await db.sequelize.transaction();

  try {
    const transfer = await Transfer.findByPk(req.params.id, { transaction });
    if (!transfer) {
      await transaction.rollback();
      return next(new ApiError(404, "Transfer not found"));
    }

    const [updatedCount] = await Transfer.update(
      { status: "CANCELLED" },
      { where: { id: req.params.id, status: "PENDING" }, transaction },
    );

    if (!updatedCount) {
      await transaction.rollback();
      return next(new ApiError(409, "Transfer cannot be cancelled"));
    }

    await transaction.commit();
    const cancelled = await Transfer.findByPk(req.params.id);

    return res
      .status(200)
      .json({ success: true, data: normalizeTransfer(cancelled) });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();
    return next(error);
  }
};

const getCustomerTransfers = async (req, res, next) => {
  try {
    const customer = await Customer.findByPk(req.params.id);
    if (!customer) return next(new ApiError(404, "Customer not found"));

    const where = { customerId: req.params.id };
    if (req.validatedStatus) where.status = req.validatedStatus;

    const transfers = await Transfer.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      data: transfers.map(normalizeTransfer),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createTransfer,
  getTransfer,
  cancelTransfer,
  getCustomerTransfers,
};
