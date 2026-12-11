import { mergeConfig } from "vitest/config";
import base from "./vite.config.ts";
import { execFile } from "node:child_process";
import { platform } from "node:process";
import { URL } from "node:url";

// Windows localhost forwarding is disabled on some WSL setups. Keep Java on Linux loopback.
// This explicit development server bridges bounded read-only requests through WSL without a shell.
const windows = platform === "win32";
/** @type {import("vite").Plugin} */
const wslReads = {
  name: "local-news-wsl-reads",
  apply: "serve",
  configureServer(server) {
    if (!windows) return;
    server.middlewares.use((request, response, next) => {
      if (!request.url?.startsWith("/api/")) return next();
      response.setHeader("Cache-Control", "no-store");
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      if (request.method !== "GET") {
        response.statusCode = 405;
        response.end('{"error":"LOCAL_NEWS_READS_ONLY"}');
        return;
      }
      const url = new URL(request.url, "http://127.0.0.1:18090");
      if (url.origin !== "http://127.0.0.1:18090" || !/^\/api\/v[12]\//.test(url.pathname)) {
        response.statusCode = 400;
        response.end('{"error":"LOCAL_NEWS_PATH_INVALID"}');
        return;
      }
      const marker = "__SG_LOCAL_HTTP_STATUS__";
      execFile("wsl.exe", ["-d", "Ubuntu", "--exec", "curl", "--silent", "--max-time", "10",
        "--write-out", `${marker}%{http_code}`, "--url", url.toString()],
      { encoding: "utf8", windowsHide: true, timeout: 15_000, maxBuffer: 300_000 }, (error, output) => {
        if (response.destroyed) return;
        const split = output.lastIndexOf(marker);
        const status = Number(output.slice(split + marker.length));
        if (error || split < 0 || !Number.isInteger(status) || status < 100 || status > 599) {
          response.statusCode = 502;
          response.end('{"error":"LOCAL_JAVA_UNAVAILABLE"}');
          return;
        }
        response.statusCode = status;
        response.end(output.slice(0, split));
      });
    });
  },
};

// Explicit local command only. Browser requests remain same-origin; keys stay in Java's private file.
export default mergeConfig(base, {
  plugins: [wslReads],
  define: {
    "import.meta.env.VITE_INSTRUMENTS_API_BASE_URL": JSON.stringify("/api/v1/instruments"),
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    proxy: windows ? {} : { "/api": { target: "http://127.0.0.1:18090", changeOrigin: false } },
  },
});
