import test from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";

const request = (path, init = {}) => new Request(`https://worker.example${path}`, init);

test("health endpoint keeps checkout and payments disabled", async () => {
  const response = await worker.fetch(request("/api/health"), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.paymentsEnabled, false);
  assert.equal(body.checkoutAvailable, false);
});

test("catalogue is informational and every product is free beta", async () => {
  const response = await worker.fetch(request("/api/catalog"), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.paymentsEnabled, false);
  assert.equal(body.products.length, 4);
  for (const item of body.products) {
    assert.equal(item.status, "free-beta");
    assert.equal(item.price, null);
    assert.equal(item.saleEnabled, false);
    assert.equal(item.languages.length, 12);
  }
});

test("unknown API routes do not create orders or accept payment claims", async () => {
  for (const path of ["/api/checkout", "/api/orders", "/api/verify-payment", "/api/payment-webhook"]) {
    const response = await worker.fetch(request(path, { method: "POST" }), {});
    assert.equal(response.status, 404, path);
  }
});

test("private download rejects missing and malformed bearer tokens", async () => {
  const missing = await worker.fetch(request("/api/download"), {});
  assert.equal(missing.status, 400);
  const malformed = await worker.fetch(request("/api/download?token=not-a-token"), {});
  assert.equal(malformed.status, 400);
});

test("private download fails closed when storage is not configured", async () => {
  const response = await worker.fetch(request(`/api/download?token=${"a".repeat(64)}`), {});
  assert.equal(response.status, 503);
});

test("private download requires a fulfilled order and consumes one grant", async () => {
  let selectCount = 0;
  let updateCount = 0;
  const env = {
    DB: {
      prepare(sql) {
        return {
          bind() {
            return {
              async first() {
                if (sql.includes("SELECT dt.object_key")) {
                  selectCount++;
                  return { object_key: "paid/en/starter.pdf", expires_at: Math.floor(Date.now() / 1000) + 300, download_count: 0, max_downloads: 2 };
                }
                if (sql.includes("UPDATE download_tokens")) {
                  updateCount++;
                  return { download_count: 1 };
                }
                throw new Error("Unexpected SQL");
              }
            };
          }
        };
      }
    },
    PREMIUM_ASSETS: {
      async get(key) {
        assert.equal(key, "paid/en/starter.pdf");
        return { body: new Response("private asset").body, size: 13, httpMetadata: { contentType: "application/pdf" } };
      }
    }
  };
  const response = await worker.fetch(request(`/api/download?token=${"b".repeat(64)}`), env);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), "private asset");
  assert.equal(response.headers.get("cache-control"), "private, no-store, max-age=0");
  assert.equal(response.headers.get("content-disposition"), 'attachment; filename="starter.pdf"');
  assert.equal(selectCount, 1);
  assert.equal(updateCount, 1);
});

test("download route rejects unsupported HTTP methods", async () => {
  const response = await worker.fetch(request("/api/download", { method: "POST" }), {});
  assert.equal(response.status, 404);
});
