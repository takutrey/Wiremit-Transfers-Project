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
  statusSchema,
} = require("../validators/transfer.validator");
const ApiError = require("../utils/api-error");

const router = express.Router();

router.post("/create-transfer", validate(createTransferSchema), createTransfer);
router.get("/get-transfer/:id", getTransfer);
router.patch("/cancel-tranfer/:id/cancel", cancelTransfer);
router.get(
  "/all-customer-tranfers/:id",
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
