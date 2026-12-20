import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createRelay, WEBHOOK_PATH } from "./webhook-tunnel.mjs";

const listen = (server) => new Promise((done) => server.listen(0, "127.0.0.1", () => done(server.address().port)));

describe("webhook relay", () => {
  const seen = [];
  const store = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ url: req.url, body, signature: req.headers["x-octap-webhook-signature"] });
      const reply = '{"received":true}';
      if (!req.headers["accept-encoding"]) return res.end(reply);
      res.setHeader("content-encoding", "gzip");
      res.end(gzipSync(reply));
    });
  });
  let relay;
  let base;

  beforeAll(async () => {
    relay = createRelay(await listen(store));
    base = `http://127.0.0.1:${await listen(relay)}`;
  });
  afterAll(() => {
    relay.close();
    store.close();
  });

  it("forwards the webhook with the exact body and signature", async () => {
    const body = '{ "id": "evt_1",  "name": "Điểm" }';
    const res = await fetch(base + WEBHOOK_PATH, {
      method: "POST",
      headers: { "x-octap-webhook-signature": "t=1,v1=ab" },
      body,
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true });
    expect(seen).toEqual([{ url: WEBHOOK_PATH, body, signature: "t=1,v1=ab" }]);
  });

  it("never lets a page, a photo or another API route through", async () => {
    const before = seen.length;
    for (const path of ["/", "/products", "/local-clone/home/a.jpg", "/api/orders", `${WEBHOOK_PATH}/../orders`]) {
      expect((await fetch(base + path)).status).toBe(404);
      expect((await fetch(base + path, { method: "POST", body: "x" })).status).toBe(404);
    }
    expect((await fetch(base + WEBHOOK_PATH)).status).toBe(404);
    expect(seen.length).toBe(before);
  });
});
