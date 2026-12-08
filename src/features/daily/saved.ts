import { useSyncExternalStore } from "react";
import { z } from "zod";
import { dailyPublicationSchema, type DailyPublication } from "./contract";
const key = "shockgraph.saved-daily.v1",
  changed = "shockgraph:saved-daily";
const savedSchema = z
  .array(
    z.object({
      id: z.uuid(),
      savedAt: z.iso.datetime(),
      publication: dailyPublicationSchema,
    }),
  )
  .max(50);
function read() {
  const raw = localStorage.getItem(key) ?? "[]";
  if (raw.length > 2_000_000) throw new Error("저장 자료가 너무 큽니다.");
  return savedSchema.parse(JSON.parse(raw));
}
function write(items: ReturnType<typeof read>) {
  const raw = JSON.stringify(items);
  if (raw.length > 2_000_000) throw new Error("저장 공간이 부족해요.");
  localStorage.setItem(key, raw);
  window.dispatchEvent(new Event(changed));
}
export function saveDaily(publication: DailyPublication) {
  const validated = dailyPublicationSchema.parse(publication),
    items = read();
  const same = items.find(
    (i) => i.publication.publicationId === validated.publicationId,
  );
  if (same) {
    if (JSON.stringify(same.publication) !== JSON.stringify(validated))
      throw new Error("같은 버전의 내용이 달라 저장하지 않았어요.");
    return same.id;
  }
  if (items.length >= 50) throw new Error("최대 50개를 보관할 수 있어요.");
  const entry = {
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
    publication: validated,
  };
  write([entry, ...items]);
  return entry.id;
}
export function removeDaily(id: string) {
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
export function useSavedDaily() {
  useSyncExternalStore(subscribe, snapshot, () => "[]");
  try {
    return { items: read(), error: "" };
  } catch {
    return {
      items: [],
      error: "저장한 소식을 읽지 못했어요. 브라우저 저장 설정을 확인해 주세요.",
    };
  }
}
