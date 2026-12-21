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

test("private download supports a private Backblaze B2 S3-compatible bucket", async () => {
  const originalFetch = globalThis.fetch;
  let requestedUrl = "";
  let authorization = "";
  globalThis.fetch = async (url, init) => {
    requestedUrl = String(url);
    authorization = init.headers.authorization || "";
    assert.equal(init.method, "GET");
    assert.ok(init.headers["x-amz-date"]);
    assert.ok(init.headers["x-amz-content-sha256"]);
    return new Response("private B2 asset", {
      status: 200,
      headers: { "content-type": "application/pdf", "content-length": "16" }
    });
  };
  try {
    const env = {
      B2_ENDPOINT: "https://s3.us-west-004.backblazeb2.com",
      B2_BUCKET: "soloflow-private",
      B2_REGION: "us-west-004",
      B2_KEY_ID: "test-key-id",
      B2_APP_KEY: "test-application-key",
      DB: {
        prepare(sql) {
          return {
            bind() {
              return {
                async first() {
                  if (sql.includes("SELECT dt.object_key")) {
                    return { object_key: "paid/en/starter.pdf", expires_at: Math.floor(Date.now() / 1000) + 300, download_count: 0, max_downloads: 2 };
                  }
                  if (sql.includes("UPDATE download_tokens")) return { download_count: 1 };
                  throw new Error("Unexpected SQL");
                }
              };
            }
          };
        }
      }
    };
    const response = await worker.fetch(request(`/api/download?token=${"c".repeat(64)}`), env);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "private B2 asset");
    assert.equal(requestedUrl, "https://s3.us-west-004.backblazeb2.com/soloflow-private/paid/en/starter.pdf");
    assert.ok(authorization.startsWith("AWS4-HMAC-SHA256 Credential=test-key-id/"));
    assert.equal(response.headers.get("cache-control"), "private, no-store, max-age=0");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("download route rejects unsupported HTTP methods", async () => {
  const response = await worker.fetch(request("/api/download", { method: "POST" }), {});
  assert.equal(response.status, 404);
});
