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

test("lists customers with labels and IDs", async () => {
  const response = await request(app).get("/customers");

  expect(response.status).toBe(200);
  expect(response.body.data).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ id: customerOne.id, name: customerOne.name }),
      expect.objectContaining({ id: customerTwo.id, name: customerTwo.name }),
    ]),
  );
  expect(response.body.data[0].email).toBeUndefined();
});

test("lists recipients for a customer with IDs and display data", async () => {
  const response = await request(app).get(
    `/customers/${customerOne.id}/recipients`,
  );

  expect(response.status).toBe(200);
  expect(response.body.data).toEqual([
    expect.objectContaining({
      id: recipientOne.id,
      customerId: customerOne.id,
      name: recipientOne.name,
      accountNumber: recipientOne.accountNumber,
    }),
  ]);
});

test("rejects recipient listing for an unknown customer", async () => {
  const response = await request(app).get(
    "/customers/00000000-0000-4000-8000-000000000000/recipients",
  );

  expect(response.status).toBe(404);
});

test("creates a transfer", async () => {
  const response = await createRequest({ key: "create-key" });
  expect(response.status).toBe(201);
  expect(response.body.data.status).toBe("PENDING");
  expect(response.body.data.amount).toBe(100);
  expect(response.body.data.fee).toBe(3);
  expect(response.body.data.idempotencyKey).toBeUndefined();
  const persisted = await db.Transfer.findByPk(response.body.data.id);
  expect(persisted.idempotencyKey).toBe("create-key");
});

test("requires an idempotency key header and rejects it in the request body", async () => {
  const response = await request(app).post("/transfers").send({
    customerId: customerOne.id,
    recipientId: recipientOne.id,
    amount: 100,
  });

  expect(response.status).toBe(400);

  const bodyKeyResponse = await request(app)
    .post("/transfers")
    .set("Idempotency-Key", "body-key")
    .send({
      customerId: customerOne.id,
      recipientId: recipientOne.id,
      amount: 100,
      idempotencyKey: "body-key",
    });

  expect(bodyKeyResponse.status).toBe(400);
});

test("validates the idempotency key header separately", async () => {
  const response = await request(app)
    .post("/transfers")
    .set("Idempotency-Key", "   ")
    .send({
      customerId: customerOne.id,
      recipientId: recipientOne.id,
      amount: 100,
    });

  expect(response.status).toBe(400);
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

test("handles concurrent duplicate submissions as one transfer", async () => {
  const [first, retry] = await Promise.all([
    createRequest({ key: "concurrent-key", amount: 88 }),
    createRequest({ key: "concurrent-key", amount: 88 }),
  ]);

  expect(first.status).toBe(201);
  expect(retry.status).toBe(201);
  expect(first.body.data.id).toBe(retry.body.data.id);
  expect(
    await db.Transfer.count({
      where: { customerId: customerOne.id, idempotencyKey: "concurrent-key" },
    }),
  ).toBe(1);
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
