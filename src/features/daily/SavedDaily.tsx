import { useState } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { removeDaily, useSavedDaily } from "./saved";
import { DailyDocument } from "./DailyPanel";
import { getDailyPublication } from "./api";
import type { DailyPublication } from "./contract";
export function DailySavedList() {
  const saved = useSavedDaily();
  const [error, setError] = useState("");
  return (
    <>
      {(saved.error || error) && <p role="alert">{saved.error || error}</p>}
      {saved.items.length > 0 && (
        <section className="saved-list" aria-label="저장한 뉴스">
          <h2>저장한 소식</h2>
          {saved.items.map((item) => (
            <article key={item.id}>
              <Link to={`/saved/daily/${item.id}`}>
                <span>
                  {item.publication.payload.symbol} ·{" "}
                  {item.publication.payload.sessionDate}
                </span>
                <h2>{item.publication.payload.title}</h2>
                <small>
                  버전 {item.publication.revision} · 저장{" "}
                  {new Date(item.savedAt).toLocaleDateString("ko-KR")}
                </small>
              </Link>
              <button
                aria-label={`${item.publication.payload.symbol} 소식 저장 취소`}
                onClick={() => {
                  try {
                    removeDaily(item.id);
                    setError("");
                  } catch {
                    setError("저장 취소를 완료하지 못했어요.");
                  }
                }}
              >
                저장 취소
              </button>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
function SavedDocument({ publication }: { publication: DailyPublication }) {
  const current = useQuery({
    queryKey: [
      "daily-news",
      publication.payload.symbol,
      publication.publicationId,
    ],
    queryFn: ({ signal }) =>
      getDailyPublication(
        publication.payload.symbol,
        publication.publicationId,
        signal,
      ),
    retry: false,
    staleTime: 0,
  });
  return (
    <>
      <p className="daily-notice" role="status">
        읽을 당시의 저장본이에요. 현재 공개 내용과 다를 수 있어요.
      </p>
      {current.isSuccess && current.data === null && (
        <p role="alert">
          이 버전은 현재 공개되지 않아요. 수정 또는 철회됐을 수 있어요.
        </p>
      )}
      {current.isError && (
        <p role="status">현재 공개 상태를 확인하지 못했어요.</p>
      )}
      <DailyDocument publication={publication} savedCopy />
      <Link to={`/assets/${publication.payload.symbol}`}>
        현재 기업 인사이트 확인 →
      </Link>
    </>
  );
}
export function SavedDailyPage() {
  const { id } = useParams();
  const saved = useSavedDaily();
  const item = saved.items.find((i) => i.id === id);
  return (
    <section className="saved-page">
      <Link to="/saved">← 보관함</Link>
      <h1>저장한 소식</h1>
      {saved.error && <p role="alert">{saved.error}</p>}
      {item ? (
        <SavedDocument publication={item.publication} />
      ) : (
        <p>이 브라우저에 저장된 소식을 찾을 수 없어요.</p>
      )}
    </section>
  );
}
