function amountToCents(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new RangeError("Amount must be a finite number");
  }
  return Math.round((amount + Number.EPSILON) * 100);
}

function calculateFee(amount) {
  const amountCents = amountToCents(amount);
  if (amountCents < 1000)
    throw new RangeError("Amount must be at least USD 10");
  if (amountCents > 100000)
    throw new RangeError("Amount must not exceed USD 1,000");

  const feeCents = Math.max(200, Math.round((amountCents * 3) / 100));
  return {
    amount: (amountCents / 100).toFixed(2),
    fee: (feeCents / 100).toFixed(2),
    total: ((amountCents + feeCents) / 100).toFixed(2),
  };
}

module.exports = { calculateFee };
