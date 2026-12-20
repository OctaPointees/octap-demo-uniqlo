// Gives the local store a public webhook address: `npm run demo:tunnel`.
//
// OctaP can't reach localhost, so this opens a Cloudflare quick tunnel. The tunnel does not point at
// the store: it points at a small relay here that lets through POST /api/octap/webhook and nothing
// else, so the store's pages and photos are never on the internet. The address changes on every run.
import { spawn } from "node:child_process";
import { createServer, request } from "node:http";
import { pathToFileURL } from "node:url";

export const WEBHOOK_PATH = "/api/octap/webhook";
const MAX_BODY_BYTES = 1024 * 1024;

/** A server that forwards only the webhook, byte for byte (OctaP signs the exact body). */
export function createRelay(storePort) {
  return createServer((req, res) => {
    const answer = (status, error) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify({ error }));
    };
    if (req.method !== "POST" || req.url !== WEBHOOK_PATH) return answer(404, "not_found");

    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY_BYTES) chunks.push(chunk);
    });
    req.on("end", () => {
      if (size > MAX_BODY_BYTES) return answer(413, "too_large");
      const body = Buffer.concat(chunks);
      const headers = { ...req.headers, host: `127.0.0.1:${storePort}`, "content-length": body.length };
      delete headers["transfer-encoding"];
      // a plain reply: only its content type is passed back, so a compressed one would be unreadable
      delete headers["accept-encoding"];
      const forward = request(
        { host: "127.0.0.1", port: storePort, path: WEBHOOK_PATH, method: "POST", headers },
        (reply) => {
          console.log(`${new Date().toLocaleTimeString("vi-VN")}  webhook -> ${reply.statusCode}`);
          res.writeHead(reply.statusCode ?? 502, { "content-type": reply.headers["content-type"] ?? "application/json" });
          reply.pipe(res);
        },
      );
      forward.on("error", () => {
        console.log(`The store is not running on port ${storePort}.`);
        if (!res.headersSent) answer(502, "store_not_running");
      });
      forward.end(body);
    });
  });
}

const ATTEMPTS = 6;

/** Runs cloudflared. Cloudflare sometimes times out handing out an address, so that part is retried. */
function openTunnel(relayPort, attempt = 1) {
  const tunnel = spawn("cloudflared", ["tunnel", "--no-autoupdate", "--url", `http://127.0.0.1:${relayPort}`], {
    stdio: ["ignore", "ignore", "pipe"],
  });
  let url = null;
  let ready = false;
  let log = "";
  tunnel.stderr.on("data", (data) => {
    log = (log + data).slice(-20_000);
    url ??= /https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/.exec(log)?.[0] ?? null;
    if (!ready && url && log.includes("Registered tunnel connection")) {
      ready = true;
      console.log(`\nWebhook URL to paste in the OctaP console:\n\n  ${url}${WEBHOOK_PATH}\n`);
      console.log("Keep this window open. Closing it, or running this again, changes the address.\n");
    }
  });
  tunnel.on("error", () => {
    console.error("cloudflared was not found. Install it: winget install Cloudflare.cloudflared");
    process.exit(1);
  });
  tunnel.on("exit", (code) => {
    if (!url && attempt < ATTEMPTS) {
      console.log(`Cloudflare gave no address (try ${attempt} of ${ATTEMPTS}). Trying again...`);
      setTimeout(() => openTunnel(relayPort, attempt + 1), 2000);
      return;
    }
    console.error(log.split("\n").slice(-6).join("\n"));
    console.error(`The tunnel stopped (${code}). Check the network, then run npm run demo:tunnel again.`);
    process.exit(1);
  });
  process.removeAllListeners("SIGINT").removeAllListeners("SIGTERM");
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => (tunnel.kill(), process.exit(0)));
}

function main() {
  const relay = createRelay(Number(process.argv[2] ?? 3002));
  console.log("Asking Cloudflare for an address...");
  relay.listen(0, "127.0.0.1", () => openTunnel(relay.address().port));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
