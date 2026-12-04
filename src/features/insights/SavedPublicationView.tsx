import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { getInsight } from "./api";
import type { Insight } from "./contract";
import { InsightDocument } from "./InsightDocument";

/** Rechecks server status without rewriting or deleting the reader's stored snapshot. */
export function SavedPublicationView({ insight }: { insight: Insight }) {
  const query = useQuery({
    queryKey: [
      "saved-publication-status",
      insight.symbol,
      insight.publicationId,
    ],
    queryFn: ({ signal }) =>
      getInsight(insight.symbol, insight.publicationId, signal),
    retry: false,
    staleTime: 0,
  });
  const withdrawn = query.data?.status === "WITHDRAWN";
  return (
    <>
      <p>저장본 · 당시 읽은 수치와 출처를 보관하고 있어요.</p>
      {withdrawn ? (
        <>
          <p role="alert">
            이 인사이트는 공개가 철회됐어요. {query.data?.withdrawalReason}
          </p>
          <details>
            <summary>당시 저장한 본문 보기</summary>
            <InsightDocument insight={insight} />
          </details>
        </>
      ) : (
        <>
          {query.isPending || query.isError ? (
            <p role="status">
              현재 공개 상태를 확인하지 못했어요. 아래는 이 브라우저의
              저장본입니다.
            </p>
          ) : query.data === null ? (
            <p role="status">
              현재 공개본을 찾지 못했어요. 아래 저장본은 자동으로 바뀌지
              않습니다.
            </p>
          ) : (
            <p role="status">현재도 공개된 버전입니다.</p>
          )}
          <InsightDocument insight={insight} />
        </>
      )}
      <Link to={`/assets/${insight.symbol}/insights/${insight.publicationId}`}>
        공개 상태 확인 →
      </Link>
    </>
  );
}
