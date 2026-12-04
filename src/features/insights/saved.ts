import { useSyncExternalStore } from "react";
import { z } from "zod";
import { parseInsight, type Insight } from "./contract";
const key = "shockgraph.saved-publications.v2";
const changed = "shockgraph:saved-publications";
type Saved = { id: string; savedAt: string; insight: Insight };
function read(): Saved[] {
  const raw = localStorage.getItem(key) ?? "[]";
  if (raw.length > 2_000_000) throw new Error("저장 자료가 너무 큽니다.");
  return z
    .array(
      z.object({
        id: z.uuid(),
        savedAt: z.iso.datetime(),
        insight: z.unknown(),
      }),
    )
    .max(50)
    .parse(JSON.parse(raw))
    .map((item) => {
      const symbol = z
        .object({ symbol: z.string() })
        .parse(item.insight).symbol;
      return { ...item, insight: parseInsight(item.insight, symbol) };
    });
}
function write(items: Saved[]) {
  const raw = JSON.stringify(items);
  if (raw.length > 2_000_000)
    throw new Error("저장 공간이 부족해요. 이전 항목을 정리해 주세요.");
  localStorage.setItem(key, raw);
  window.dispatchEvent(new Event(changed));
}
export function savePublication(insight: Insight) {
  const validated = parseInsight(insight, insight.symbol);
  if (validated.status !== "PUBLISHED")
    throw new Error("공개된 본문만 저장할 수 있어요.");
  const items = read();
  const same = items.find(
    (item) =>
      item.insight.publicationId === validated.publicationId &&
      item.insight.revision === validated.revision,
  );
  if (same) {
    if (JSON.stringify(same.insight) !== JSON.stringify(validated))
      throw new Error("같은 버전의 내용이 달라 저장하지 않았어요.");
    return same.id;
  }
  if (items.length >= 50) throw new Error("최대 50개를 보관할 수 있어요.");
  const entry = {
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    insight: validated,
  };
  write([entry, ...items]);
  return entry.id;
}
export function removePublication(id: string) {
  write(read().filter((item) => item.id !== id));
}
function snapshot() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "!unavailable";
  }
}
function subscribe(callback: () => void) {
  window.addEventListener(changed, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(changed, callback);
    window.removeEventListener("storage", callback);
  };
}
export function useSavedPublications() {
  useSyncExternalStore(subscribe, snapshot, () => "[]");
  try {
    return { items: read(), error: "" };
  } catch {
    return {
      items: [],
      error: "저장 자료를 읽지 못했어요. 브라우저 저장 설정을 확인해 주세요.",
    };
  }
}
