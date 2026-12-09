const { calculateFee } = require("../../utils/fee-calculator");

test.each([
  [10, "2.00", "12.00"],
  [50, "2.00", "52.00"],
  [66.67, "2.00", "68.67"],
  [100, "3.00", "103.00"],
  [1000, "30.00", "1030.00"],
])("calculate fee for $%s", (amount, fee, total) => {
  expect(calculateFee(amount)).toEqual({
    amount: amount.toFixed(2),
    fee,
    total,
  });
});

test("rejects amounts below the minimum", () => {
  expect(() => calculateFee(9.99)).toThrow("at least USD 10");
});

test("rejects amounts above the maximum", () => {
  expect(() => calculateFee(1000.01)).toThrow("USD 1,000");
});

test("rejects invalid amounts", () => {
  expect(() => calculateFee(NaN)).toThrow("finite");
  expect(() => calculateFee(Infinity)).toThrow("finite");
});

test("rounds a 3 percent fee to cents", () => {
  expect(calculateFee(66.66).fee).toBe("2.00");
  expect(calculateFee(66.67).fee).toBe("2.00");
  expect(calculateFee(33.33).fee).toBe("2.00");
});
