import type { ReactNode } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getInsight, listInsights } from "./api";
import { InsightDocument } from "./InsightDocument";
import { useState } from "react";
import { savePublication } from "./saved";

export function PublishedInsights({
  symbol,
  publicationId,
  fallback,
}: {
  symbol: string;
  publicationId?: string;
  fallback?: ReactNode;
}) {
  const [saved, setSaved] = useState({ publicationId: "", id: "" });
  const [saveError, setSaveError] = useState("");
  const query = useQuery({
    queryKey: ["structured-insights", symbol, publicationId ?? "latest"],
    queryFn: async ({ signal }) =>
      publicationId
        ? getInsight(symbol, publicationId, signal)
        : listInsights(symbol, signal),
    staleTime: 30_000,
    retry: false,
  });
  const latest = useQuery({
    queryKey: ["structured-insights", symbol, "latest"],
    queryFn: ({ signal }) => listInsights(symbol, signal),
    enabled: Boolean(publicationId),
    staleTime: 30_000,
    retry: false,
  });
  if (query.isPending) return <p role="status">인사이트를 불러오고 있어요.</p>;
  if (query.isError)
    return (
      <section className="desk-empty">
        <p role="alert">인사이트를 불러오지 못했어요.</p>
        <button onClick={() => void query.refetch()}>다시 확인</button>
      </section>
    );
  const items = Array.isArray(query.data)
    ? query.data
    : query.data
      ? [query.data]
      : [];
  const selected = items[0];
  if (!selected)
    return (
      <>
        {publicationId ? (
          <p role="status">
            공개된 인사이트를 찾을 수 없어요.{" "}
            <Link to={`/assets/${symbol}`}>기업으로 돌아가기</Link>
          </p>
        ) : (
          fallback
        )}
      </>
    );
  if (selected.status === "WITHDRAWN")
    return <InsightDocument insight={selected} />;
  return (
    <>
      <div className="insight-save">
        <div>
          {saved.id && saved.publicationId === selected.publicationId ? (
            <Link to={`/saved/${saved.id}`}>저장한 인사이트 보기 ↗</Link>
          ) : (
            <button
              onClick={() => {
                try {
                  setSaved({
                    publicationId: selected.publicationId,
                    id: savePublication(selected),
                  });
                  setSaveError("");
                } catch {
                  setSaveError(
                    "저장하지 못했어요. 브라우저 저장 설정과 공간을 확인해 주세요.",
                  );
                }
              }}
            >
              인사이트 저장
            </button>
          )}
          <span>이 브라우저에 저장 · 당시 수치와 출처를 보관해요.</span>
        </div>
        <p role="status">{saveError}</p>
      </div>
      <div className="desk-detail-bar">
        <Link to={`/assets/${symbol}/insights/${selected.publicationId}`}>
          이 버전의 고정 링크 ↗
        </Link>
        <span>버전 {selected.revision}</span>
        {publicationId &&
          latest.data?.[0] &&
          latest.data[0].publicationId !== selected.publicationId &&
          latest.data[0].generatedAt > selected.generatedAt && (
            <Link
              to={`/assets/${symbol}/insights/${latest.data[0].publicationId}`}
            >
              이 기업의 새 인사이트 보기 →
            </Link>
          )}
        {selected.supersedes && (
          <Link to={`/assets/${symbol}/insights/${selected.supersedes}`}>
            이전 공개 버전 →
          </Link>
        )}
      </div>
      <InsightDocument key={selected.publicationId} insight={selected} />
      {!publicationId && items.length > 1 && (
        <section className="desk-source">
          <h3>이전 인사이트</h3>
          <ul>
            {items.slice(1).map((item) => (
              <li key={item.publicationId}>
                <Link to={`/assets/${symbol}/insights/${item.publicationId}`}>
                  {item.reportPeriod.label} · {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
