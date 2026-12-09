import { z } from "zod";
import { MIN_AMOUNT, MAX_AMOUNT } from "../utils/fee-calculator.js";

export const uuidField = (label) =>
  z.string().trim().min(1, `${label} is required`).uuid(`${label} must be a valid UUID`);

export const transferSchema = z.object({
  customerId: uuidField("Customer"),
  recipientId: uuidField("Recipient"),
  amount: z
    .string()
    .trim()
    .min(1, "Amount is required")
    .refine((v) => Number.isFinite(Number(v)), "Amount must be a valid number")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(MIN_AMOUNT, "Amount must be at least USD 10")
        .max(MAX_AMOUNT, "Amount must not exceed USD 1,000")
        .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, "Amount can have at most 2 decimal places"),
    ),
});

export const customerSchema = z.object({ customerId: uuidField("Customer ID") });
