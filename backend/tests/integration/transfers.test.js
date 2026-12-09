require("dotenv").config();

process.env.NODE_ENV = "test";
const request = require("supertest");
const app = require("../../index");
const db = require("../../models");

let customerOne;
let customerTwo;
let recipientOne;
let recipientTwo;

beforeAll(async () => {
  await db.sequelize.authenticate();
  await db.Transfer.destroy({ where: {}, force: true });
  await db.Recipient.destroy({ where: {}, force: true });
  await db.Customer.destroy({ where: {}, force: true });

  customerOne = await db.Customer.create({
    name: "Test Customer",
    email: "test1@example.com",
  });
  customerTwo = await db.Customer.create({
    name: "Other Customer",
    email: "test2@example.com",
  });
  recipientOne = await db.Recipient.create({
    customerId: customerOne.id,
    name: "Test Recipient",
    accountNumber: "TEST-001",
  });
  recipientTwo = await db.Recipient.create({
    customerId: customerTwo.id,
    name: "Other Recipient",
    accountNumber: "TEST-002",
  });
});

afterAll(async () => {
  await db.Transfer.destroy({ where: {}, force: true });
  await db.Recipient.destroy({ where: {}, force: true });
  await db.Customer.destroy({ where: {}, force: true });
  await db.sequelize.close();
});

function createRequest(overrides = {}) {
  return request(app)
    .post("/transfers")
    .set("Idempotency-Key", overrides.key || "test-key")
    .send({
      customerId: overrides.customerId || customerOne.id,
      recipientId: overrides.recipientId || recipientOne.id,
      amount: overrides.amount === undefined ? 100 : overrides.amount,
    });
}

test("creates a transfer", async () => {
  const response = await createRequest({ key: "create-key" });
  expect(response.status).toBe(201);
  expect(response.body.data.status).toBe("PENDING");
  expect(response.body.data.amount).toBe(100);
  expect(response.body.data.fee).toBe(3);
});

test("generates an idempotency key when none is provided", async () => {
  const response = await request(app).post("/transfers").send({
    customerId: customerOne.id,
    recipientId: recipientOne.id,
    amount: 100,
  });

  expect(response.status).toBe(201);
  expect(response.body.data.idempotencyKey).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  );
});

test("rejects amounts below USD 10", async () => {
  expect((await createRequest({ key: "low-key", amount: 9 })).status).toBe(400);
});

test("rejects amounts above USD 1000", async () => {
  expect((await createRequest({ key: "high-key", amount: 1001 })).status).toBe(
    400,
  );
});

test("rejects a recipient belonging to another customer", async () => {
  const response = await createRequest({
    key: "recipient-key",
    recipientId: recipientTwo.id,
  });
  expect(response.status).toBe(404);
});

test("rejects unknown customer", async () => {
  const response = await createRequest({
    key: "unknown-key",
    customerId: "00000000-0000-4000-8000-000000000000",
  });
  expect(response.status).toBe(404);
});

test("returns existing transfer for same idempotency payload and conflicts for different payload", async () => {
  const first = await createRequest({ key: "idem-key", amount: 75 });
  expect(first.status).toBe(201);
  const retry = await createRequest({ key: "idem-key", amount: 75 });
  expect(retry.status).toBe(201);
  expect(retry.body.data.id).toBe(first.body.data.id);
  const conflict = await createRequest({ key: "idem-key", amount: 76 });
  expect(conflict.status).toBe(409);
});

test("gets missing transfer as 404", async () => {
  const response = await request(app).get(
    "/transfers/00000000-0000-4000-8000-000000000000",
  );
  expect(response.status).toBe(404);
});

test("cancels pending transfer and rejects cancelling it again", async () => {
  const created = await createRequest({ key: "cancel-key", amount: 40 });
  const id = created.body.data.id;
  const cancelled = await request(app).patch(`/transfers/${id}/cancel`);
  expect(cancelled.status).toBe(200);
  expect(cancelled.body.data.status).toBe("CANCELLED");
  const again = await request(app).patch(`/transfers/${id}/cancel`);
  expect(again.status).toBe(409);
});

test("rejects cancellation of non-pending transfer", async () => {
  const transfer = await db.Transfer.create({
    customerId: customerOne.id,
    recipientId: recipientOne.id,
    amount: "100.00",
    fee: "3.00",
    total: "103.00",
    status: "PAID",
    idempotencyKey: "paid-key",
  });
  const response = await request(app).patch(`/transfers/${transfer.id}/cancel`);
  expect(response.status).toBe(409);
});

test("lists newest customer transfers first and filters status", async () => {
  const first = await createRequest({ key: "list-key-1", amount: 20 });
  await new Promise((resolve) => setTimeout(resolve, 20));
  const second = await createRequest({ key: "list-key-2", amount: 30 });
  const list = await request(app).get(`/customers/${customerOne.id}/transfers`);
  expect(list.status).toBe(200);
  expect(list.body.data[0].id).toBe(second.body.data.id);
  expect(list.body.data[1].id).toBe(first.body.data.id);

  const pending = await request(app).get(
    `/customers/${customerOne.id}/transfers?status=PENDING`,
  );
  expect(pending.status).toBe(200);
  expect(pending.body.data.every((item) => item.status === "PENDING")).toBe(
    true,
  );
});
