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

router.post("/transfers", validate(createTransferSchema), createTransfer);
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
