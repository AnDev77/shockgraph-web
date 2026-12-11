import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { getDaily, getDailyPublication } from "./api";
import type { DailyPublication } from "./contract";
import { saveDaily } from "./saved";
import "./daily.css";

const labels = {
  background: "이전 공시와 배경",
  news: "새로 확인한 소식",
  priceContext: "주가 움직임의 배경",
  risks: "함께 볼 위험",
  unknowns: "아직 확인할 점",
};
const roles = {
  BACKGROUND: "이전 자료",
  IN_PRICE_WINDOW: "가격 관측 기간의 소식",
  AFTER_CLOSE: "장 마감 뒤 소식",
};
const strengths = {
  NONE: "확인한 내용",
  POSSIBLE: "가능한 배경",
  REPORTED: "보도된 설명",
  INSUFFICIENT: "연결 근거 부족",
};
const time = (value: string, zone: string) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: zone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
export function DailyDocument({
  publication,
  stale = false,
  savedCopy = false,
}: {
  publication: DailyPublication;
  stale?: boolean;
  savedCopy?: boolean;
}) {
  const p = publication.payload;
  const [openSource, setOpenSource] = useState("");
  const [savedId, setSavedId] = useState("");
  const [saveError, setSaveError] = useState("");
  const sources = new Map(p.evidence.map((e) => [e.id, e]));
  const numbers = new Map(
    p.numberCatalog.map((number) => [number.id, number.display]),
  );
  const price = numbers.get("close") ?? "자료 없음";
  const change = numbers.get("returnPct");
  const volume = numbers.get("volumeRatio20d") ?? "자료 없음";
  return (
    <article className="daily-document" aria-label="뉴스와 주가 흐름">
      <header className="daily-heading">
        <div>
          <span className="daily-eyebrow">
            뉴스 · {p.sessionDate} 미국 거래일
          </span>
          <h3>{p.title}</h3>
        </div>
        <span className="daily-review">
          {savedCopy ? "저장 당시 검토본" : "내용 검토 완료"}
        </span>
      </header>
      {stale && (
        <p className="daily-notice" role="status">
          새 거래일 또는 수정 자료가 있어요. 새 공개본을 확인하기 전까지 이전
          검토본을 보여드려요.
        </p>
      )}
      {p.dataStatus === "PARTIAL" && (
        <p className="daily-notice">
          일부 뉴스나 시세 자료가 아직 준비되지 않았어요. 확인된 근거만 표시했어요.
        </p>
      )}
      <dl className="daily-market">
        <div>
          <dt>일봉 종가</dt>
          <dd>{price}</dd>
        </div>
        <div data-direction={p.market.direction}>
          <dt>전 거래일 대비</dt>
          <dd>
            {change
              ? `${p.market.direction === "UP" ? "+" : ""}${change}`
              : "자료 없음"}
          </dd>
        </div>
        <div>
          <dt>이전 20거래일 평균 대비 거래량</dt>
          <dd>{volume}</dd>
        </div>
      </dl>
      <p className="daily-basis">
        Alpaca · {p.market.feed?.toUpperCase() ?? "시세 없음"} ·{" "}
        {p.market.adjustment === "split"
          ? "주식 분할 조정"
          : p.market.adjustment === "all"
            ? "전체 조정"
            : "비조정"}{" "}
        · 일봉 거래량에는 장외 거래가 포함될 수 있어요.
      </p>
      {p.sections.map(
        (s) =>
          s.claims.length > 0 && (
            <section key={s.id} className="daily-section">
              <h4>{labels[s.id]}</h4>
              {s.claims.map((c, index) => (
                <div className="daily-claim" key={`${s.id}-${index}`}>
                  {s.id === "priceContext" && (
                    <span className="daily-strength">
                      {strengths[c.linkStrength]}
                    </span>
                  )}
                  <p>{c.text}</p>
                  <div className="daily-citations">
                    {c.evidenceIds
                      .filter((id) => sources.has(id))
                      .map((id) => {
                        const e = sources.get(id)!;
                        return (
                          <button
                            key={id}
                            aria-expanded={openSource === id}
                            aria-controls={`daily-source-${publication.publicationId}-${id}`}
                            onClick={() =>
                              setOpenSource(openSource === id ? "" : id)
                            }
                          >
                            {e.publisher} · {roles[e.temporalRole]} ↗
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </section>
          ),
      )}
      <section className="daily-sources" aria-label="뉴스 원문 출처">
        <h4>읽은 자료</h4>
        {p.evidence.map((e) => (
          <details
            key={e.id}
            id={`daily-source-${publication.publicationId}-${e.id}`}
            open={openSource === e.id}
            onToggle={(event) => {
              if (event.currentTarget.open) setOpenSource(e.id);
              else if (openSource === e.id) setOpenSource("");
            }}
          >
            <summary>
              {e.publisher} · {e.title}
            </summary>
            <span className="daily-source-role">{roles[e.temporalRole]}</span>
            <blockquote>{e.excerpt}</blockquote>
            <p>발행 {time(e.publishedAt, "Asia/Seoul")} KST</p>
            <a href={e.url} target="_blank" rel="noopener noreferrer">
              원문 읽기 ↗
            </a>
          </details>
        ))}
      </section>
      <footer className="daily-footer">
        {!savedCopy && (
          <div>
            {savedId ? (
              <Link to={`/saved/daily/${savedId}`}>저장한 소식 보기 ↗</Link>
            ) : (
              <button
                onClick={() => {
                  try {
                    setSavedId(saveDaily(publication));
                    setSaveError("");
                  } catch {
                    setSaveError(
                      "저장하지 못했어요. 브라우저 저장 설정과 공간을 확인해 주세요.",
                    );
                  }
                }}
              >
                이 소식 저장
              </button>
            )}
            <span> · 이 브라우저에 당시 내용과 출처를 보관해요.</span>
          </div>
        )}
        {saveError && <p role="alert">{saveError}</p>}
        <p>
          자료 기준 {time(p.asOf, "America/New_York")} ET ·{" "}
          {time(p.asOf, "Asia/Seoul")} KST
        </p>
        <p>
          작성 {time(p.generatedAt, "Asia/Seoul")} · 검토{" "}
          {time(publication.approvedAt, "Asia/Seoul")} KST · 버전{" "}
          {publication.revision}
        </p>
        <p>가격 변화와 뉴스의 직접적인 인과관계는 확정할 수 없어요.</p>
        <Link to={`/assets/${p.symbol}/daily/${publication.publicationId}`}>
          이 소식의 고정 링크 ↗
        </Link>
      </footer>
    </article>
  );
}
export function DailyPanel({
  symbol,
  publicationId,
}: {
  symbol: string;
  publicationId?: string;
}) {
  const query = useQuery({
    queryKey: ["daily-news", symbol, publicationId ?? "latest"],
    queryFn: async ({ signal }) => {
      if (publicationId)
        return {
          publication: await getDailyPublication(symbol, publicationId, signal),
          stale: false,
        };
      const result = await getDaily(symbol, signal);
      return { publication: result.briefing, stale: result.stale ?? false };
    },
    staleTime: 30_000,
    retry: false,
  });
  if (query.isPending)
    return (
      <p className="daily-state" role="status">
        오늘의 소식을 불러오고 있어요.
      </p>
    );
  if (query.isError)
    return (
      <section className="daily-state">
        <p role="alert">소식을 확인하지 못했어요.</p>
        <button onClick={() => void query.refetch()}>다시 확인</button>
      </section>
    );
  const result = query.data;
  const publication = result?.publication;
  if (!publication)
    return (
      <section className="daily-state">
        <h3>
          {publicationId
            ? "공개된 소식을 찾을 수 없어요."
            : "아직 공개된 오늘의 소식이 없어요."}
        </h3>
        <p>아래에서 이전 공시와 기업 자료를 확인할 수 있어요.</p>
      </section>
    );
  return (
    <DailyDocument
      key={publication.publicationId}
      publication={publication}
      stale={result?.stale ?? false}
    />
  );
}
