import { parseBriefing, type BriefingWindow } from "./schemas";

// The instrument catalog decides which symbols support briefing. A deployment may explicitly disable reads.
export const briefingEnabled = () => import.meta.env.VITE_BRIEFING_ENABLED !== "false";

function briefingBase() {
  const explicit = import.meta.env.VITE_BRIEFING_API_BASE_URL;
  if (explicit) return explicit;
  const catalog = import.meta.env.VITE_INSTRUMENTS_API_BASE_URL || "";
  // The catalog and briefing GET belong to the same Java API. No extra host setting is needed.
  if (catalog.endsWith("/api/v1/instruments")) {
    return `${catalog.slice(0, -"/api/v1/instruments".length)}/api/v1/briefings`;
  }
  return "/api/v1/briefings";
}

function endpoint(symbol: string, range: BriefingWindow) {
  if (range !== "7d" && range !== "30d") throw new Error("브리핑 조회 기간을 확인해 주세요.");
  const base = briefingBase();
  const url = new URL(base, window.location.origin);
  if ((!/^\/(?!\/)/.test(base) && url.protocol !== "https:") ||
      url.username || url.password || url.search || url.hash ||
      (!/^https:\/\//i.test(base) && url.origin !== window.location.origin)) {
    throw new Error("브리핑 API 주소를 확인해 주세요.");
  }
  url.pathname = `${url.pathname.replace(/\/$/, "")}/${encodeURIComponent(symbol)}`;
  url.searchParams.set("window", range);
  return url;
}

export async function getBriefing(symbol: string, signal: AbortSignal, range: BriefingWindow = "7d") {
  const response = await fetch(endpoint(symbol, range), {
    headers: { Accept: "application/json" },
    credentials: "omit",
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (!response.ok) throw new Error("브리핑 연결 실패");
  const briefing = parseBriefing(await response.json(), symbol);
  return briefing.status === "ready" && range === "30d"
    ? parseBriefing({ ...briefing, window: range }, symbol) : briefing;
}
