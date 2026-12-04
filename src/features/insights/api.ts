import { parseInsight } from "./contract";

export const structuredInsightsEnabled = (symbol: string) =>
  import.meta.env.VITE_STRUCTURED_INSIGHTS_ENABLED !== "false" &&
  ["CAMT", "SPCX"].includes(symbol);

function endpoint(path: string) {
  const catalog = import.meta.env.VITE_INSTRUMENTS_API_BASE_URL || "";
  const root = catalog.endsWith("/api/v1/instruments")
    ? catalog.slice(0, -"/api/v1/instruments".length)
    : "";
  const url = new URL(`${root}/api/v2/${path}`, window.location.origin);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (url.protocol !== "https:" && url.origin !== window.location.origin)
  )
    throw new Error("인사이트 API 주소를 확인해 주세요.");
  return url;
}
async function read(path: string, signal: AbortSignal) {
  const response = await fetch(endpoint(path), {
    credentials: "omit",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("인사이트를 불러오지 못했어요.");
  return response.json() as Promise<unknown>;
}
export async function listInsights(symbol: string, signal: AbortSignal) {
  const input = await read(
    `instruments/${encodeURIComponent(symbol)}/insights`,
    signal,
  );
  if (input === null || !Array.isArray(input) || input.length > 20)
    throw new Error("인사이트 목록을 확인하지 못했어요.");
  const items = input.map((item) => parseInsight(item, symbol));
  if (items.some((item) => item.status !== "PUBLISHED"))
    throw new Error("공개 목록에 잘못된 상태가 있습니다.");
  if (new Set(items.map((item) => item.publicationId)).size !== items.length)
    throw new Error("중복된 인사이트입니다.");
  return items;
}
export async function getInsight(
  symbol: string,
  id: string,
  signal: AbortSignal,
) {
  const input = await read(`insights/${encodeURIComponent(id)}`, signal);
  if (input === null) return null;
  const result = parseInsight(input, symbol);
  if (result.publicationId !== id)
    throw new Error("인사이트 버전이 일치하지 않습니다.");
  return result;
}
