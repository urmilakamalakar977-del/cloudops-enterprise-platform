const http = require("node:http");

function createOrderServer() {
  const orders = [
    { id: "ord-1001", item: "eks-worker-pack", amount: 249.0, status: "CONFIRMED", createdAt: "2026-12-03T12:00:00Z" },
  ];

  return http.createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    res.setHeader("Content-Type", "application/json");

    if (req.method === "GET" && url.pathname === "/health") {
      res.writeHead(200);
      res.end(JSON.stringify({ status: "ok", service: "order-api", ordersCount: orders.length }));
      return;
    }

    if (req.method === "GET" && url.pathname === "/orders") {
      res.writeHead(200);
      res.end(JSON.stringify({ orders }));
      return;
    }

    if (req.method === "POST" && url.pathname === "/orders") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
        if (body.length > 65536) req.destroy();
      });
      req.on("end", () => {
        try {
          const parsed = JSON.parse(body || "{}");
          if (typeof parsed.item !== "string" || !parsed.item.trim()) {
            res.writeHead(400);
            res.end(JSON.stringify({ error: "Field 'item' is required." }));
            return;
          }
          const amount = Number(parsed.amount);
          if (!Number.isFinite(amount) || amount <= 0) {
            res.writeHead(400);
            res.end(JSON.stringify({ error: "Field 'amount' must be a positive number." }));
            return;
          }
          const order = {
            id: `ord-${Date.now().toString(36)}`,
            item: parsed.item.trim(),
            amount,
            status: "CONFIRMED",
            createdAt: new Date().toISOString(),
          };
          orders.push(order);
          res.writeHead(201);
          res.end(JSON.stringify({ order, streamEvent: "OrderCreated" }));
        } catch {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "Invalid JSON body." }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: "Not found" }));
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 4001);
  createOrderServer().listen(port, () => {
    console.log(`order-api listening on :${port}`);
  });
}

module.exports = { createOrderServer };
