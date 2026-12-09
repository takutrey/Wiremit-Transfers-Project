const { z } = require("zod");

const createTransferSchema = z.object({
  customerId: z.string().uuid("Must be a valid UUID"),
  recipientId: z.string().uuid("Must be a valid UUID"),
  amount: z
    .number({
      required_error: "Amount is required",
      invalid_type_error: "Amount must be a number",
    })
    .finite("Amount must be finite")
    .min(10, "Amount must be at least USD 10")
    .max(1000, "Amount must not exceed USD 1,000"),
});

const statusSchema = z.enum(["PENDING", "PAID", "FAILED", "CANCELLED"]);

module.exports = { createTransferSchema, statusSchema };
