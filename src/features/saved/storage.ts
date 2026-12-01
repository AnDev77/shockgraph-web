import { useSyncExternalStore } from "react";
import { z } from "zod";
import { parseBriefing, type Briefing } from "../briefing/schemas";
export type ReadyBriefing = Extract<Briefing, { status: "ready" }>;
export type SavedInsight = {
  id: string;
  savedAt: string;
  briefing: ReadyBriefing;
};
const key = "shockgraph.saved-insights.v1";
const event = "shockgraph:saved-insights";
const entry = z.object({
  id: z.uuid(),
  savedAt: z.iso.datetime(),
  briefing: z.unknown(),
});
function decode(raw: string): SavedInsight[] {
  if (!raw) return [];
  if (raw.length > 2_000_000)
    throw new Error("저장된 자료가 너무 커서 읽지 못했어요.");
  const envelope = z
    .object({ version: z.literal(1), items: z.array(entry).max(50) })
    .parse(JSON.parse(raw));
  return envelope.items.map((item) => {
    const symbol = z.object({ symbol: z.string() }).parse(item.briefing).symbol;
    const briefing = parseBriefing(item.briefing, symbol);
    if (briefing.status !== "ready") throw new Error("Invalid snapshot");
    return { ...item, briefing };
  });
}
function raw() {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "!unavailable";
  }
}
function subscribe(callback: () => void) {
  window.addEventListener(event, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(event, callback);
    window.removeEventListener("storage", callback);
  };
}
export function useSavedInsights() {
  const text = useSyncExternalStore(subscribe, raw, () => "");
  try {
    return { items: decode(text), error: "" };
  } catch {
    return {
      items: [],
      error:
        "이 브라우저의 저장 자료를 읽지 못했어요. 브라우저의 저장 설정을 확인해 주세요.",
    };
  }
}
function write(items: SavedInsight[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ version: 1, items }));
    window.dispatchEvent(new Event(event));
  } catch {
    throw new Error(
      "저장하지 못했어요. 브라우저 저장 공간과 설정을 확인해 주세요.",
    );
  }
}
function currentItems() {
  try {
    return decode(raw());
  } catch {
    throw new Error(
      "기존 저장 자료를 읽지 못했어요. 브라우저의 저장 설정을 확인해 주세요.",
    );
  }
}
export function saveInsight(briefing: ReadyBriefing) {
  const items = currentItems();
  const existing = items.find(
    (i) => JSON.stringify(i.briefing) === JSON.stringify(briefing),
  );
  if (existing) return existing;
  if (items.length >= 50)
    throw new Error(
      "최대 50개까지 보관할 수 있어요. 보관함에서 필요 없는 항목을 지워주세요.",
    );
  const record = {
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    briefing,
  };
  write([record, ...items]);
  return record;
}
export function removeInsight(id: string) {
  write(currentItems().filter((i) => i.id !== id));
}
