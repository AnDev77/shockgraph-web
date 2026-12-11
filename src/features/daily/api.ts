import { dailyPublicationSchema, parseDaily } from "./contract";

async function read(path: string, signal: AbortSignal) {
  const catalog = import.meta.env.VITE_INSTRUMENTS_API_BASE_URL || "";
  const root = catalog.endsWith("/api/v1/instruments")
    ? catalog.slice(0, -"/api/v1/instruments".length)
    : "";
  const url = new URL(`${root}/api/v1/${path}`, window.location.origin);
  if (
    url.username ||
    url.password ||
    url.hash ||
    (url.protocol !== "https:" && url.origin !== window.location.origin)
  )
    throw new Error("뉴스 API 주소를 확인해 주세요.");
  const response = await fetch(url, {
    credentials: "omit",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("소식을 불러오지 못했어요.");
  if (Number(response.headers.get("content-length")) > 300_000)
    throw new Error("응답 범위를 초과했습니다.");
  const text = await response.text();
  if (text.length > 300_000) throw new Error("응답 범위를 초과했습니다.");
  return JSON.parse(text) as unknown;
}
export async function getDaily(symbol: string, signal: AbortSignal) {
  const value = await read(
    `daily-briefings/${encodeURIComponent(symbol)}`,
    signal,
  );
  return parseDaily(
    value ?? {
      schemaVersion: 1,
      symbol,
      status: "UNAVAILABLE",
      reason: "NO_APPROVED_BRIEFING",
      briefing: null,
    },
    symbol,
  );
}
export async function getDailyPublication(
  symbol: string,
  id: string,
  signal: AbortSignal,
) {
  const value = await read(
    `daily-publications/${encodeURIComponent(id)}`,
    signal,
  );
  if (value === null) return null;
  const result = dailyPublicationSchema.parse(value);
  if (result.publicationId !== id || result.payload.symbol !== symbol)
    throw new Error("뉴스 버전이 일치하지 않습니다.");
  return result;
}
