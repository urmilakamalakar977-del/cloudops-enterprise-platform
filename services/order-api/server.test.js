const assert = require("node:assert/strict");
const { after, before, describe, it } = require("node:test");
const { createOrderServer } = require("./server");

describe("order-api microservice", () => {
  let server;
  let baseUrl;

  before(async () => {
    server = createOrderServer();
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("returns healthy status", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.status, "ok");
    assert.equal(json.service, "order-api");
  });

  it("validates and creates an order", async () => {
    const bad = await fetch(`${baseUrl}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: "", amount: -5 }),
    });
    assert.equal(bad.status, 400);

    const created = await fetch(`${baseUrl}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item: "sagemaker-endpoint", amount: 99.5 }),
    });
    assert.equal(created.status, 201);
    const json = await created.json();
    assert.equal(json.order.item, "sagemaker-endpoint");
    assert.equal(json.streamEvent, "OrderCreated");
  });
});
