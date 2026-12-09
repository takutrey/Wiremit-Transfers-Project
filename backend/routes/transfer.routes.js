const express = require("express");
const {
  createTransfer,
  getTransfer,
  cancelTransfer,
  getCustomerTransfers,
} = require("../controllers/transfer.controller");
const validate = require("../middleware/validate.middleware");
const {
  createTransferSchema,
  idempotencyKeySchema,
  statusSchema,
} = require("../validators/transfer.validator");
const ApiError = require("../utils/api-error");
const {
  getCustomers,
  getCustomerRecipients,
} = require("../controllers/customer.controller");

const router = express.Router();

router.get("/customers", getCustomers);
router.get("/customers/:id/recipients", getCustomerRecipients);

const validateIdempotencyKey = (req, res, next) => {
  const result = idempotencyKeySchema.safeParse(
    req.headers["idempotency-key"],
  );
  if (!result.success) {
    return next(new ApiError(400, result.error.issues[0].message));
  }
  next();
};

router.post(
  "/transfers",
  validateIdempotencyKey,
  validate(createTransferSchema),
  createTransfer,
);
router.get("/transfers/:id", getTransfer);
router.patch("/transfers/:id/cancel", cancelTransfer);
router.get(
  "/customers/:id/transfers",
  (req, res, next) => {
    if (req.query.status !== undefined) {
      const result = statusSchema.safeParse(req.query.status);
      if (!result.success)
        return next(new ApiError(400, "Invalid transfer status"));
      req.validatedStatus = result.data;
    }
    next();
  },
  getCustomerTransfers,
);

module.exports = router;
