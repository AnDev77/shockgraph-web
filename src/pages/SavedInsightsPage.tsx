import { useState } from "react";
import { Link, useParams } from "react-router";
import { BriefingDocument } from "../features/briefing/BriefingPanel";
import { removeInsight, useSavedInsights } from "../features/saved/storage";
import {
  removePublication,
  useSavedPublications,
} from "../features/insights/saved";
import { SavedPublicationView } from "../features/insights/SavedPublicationView";
import { DailySavedList } from "../features/daily/SavedDaily";
import { useSavedDaily } from "../features/daily/saved";
export function SavedInsightsPage() {
  const saved = useSavedInsights();
  const publications = useSavedPublications();
  const daily = useSavedDaily();
  const { id } = useParams();
  const [error, setError] = useState("");
  const selected = saved.items.find((i) => i.id === id);
  const publication = publications.items.find((item) => item.id === id);
  return (
    <section className="saved-page">
      <header className="saved-heading">
        <h1>저장한 인사이트</h1>
        <p>다시 읽고 싶은 내용은, 읽은 모습 그대로.</p>
        <small>
          이 브라우저에 보관돼요. 로그인 계정과 동기화되지 않으며 브라우저
          데이터를 지우면 삭제됩니다.
        </small>
      </header>
      {saved.error && <p role="alert">{saved.error}</p>}
      {publications.error && <p role="alert">{publications.error}</p>}
      {error && <p role="alert">{error}</p>}
      {id ? (
        publication ? (
          <article className="saved-document">
            <Link to="/saved">← 보관함</Link>
            <SavedPublicationView insight={publication.insight} />
          </article>
        ) : selected ? (
          <article className="saved-document">
            <Link to="/saved">← 보관함</Link>
            <header>
              <h2>{selected.briefing.symbol}</h2>
              <span>저장본 · 현재 인사이트와 다를 수 있어요.</span>
              <p>
                저장한 날짜 {new Date(selected.savedAt).toLocaleString("ko-KR")}
              </p>
            </header>
            <BriefingDocument data={selected.briefing} />
            <Link to={`/assets/${selected.briefing.symbol}`}>
              현재 인사이트 확인 →
            </Link>
          </article>
        ) : (
          <p>
            이 브라우저에 저장된 항목이 없어요.{" "}
            <Link to="/saved">보관함으로</Link>
          </p>
        )
      ) : saved.items.length ? (
        <div className="saved-list">
          {saved.items.map((item) => (
            <article key={item.id}>
              <Link to={`/saved/${item.id}`}>
                <span>
                  {item.briefing.symbol}{" "}
                  <time>
                    {new Date(item.briefing.generated_at).toLocaleString(
                      "ko-KR",
                    )}
                  </time>
                </span>
                <h2>{item.briefing.summary[0]?.text}</h2>
                <small>
                  저장일 {new Date(item.savedAt).toLocaleDateString("ko-KR")} ·
                  원문 {item.briefing.citations.length}개
                </small>
              </Link>
              <button
                onClick={() => {
                  try {
                    removeInsight(item.id);
                    setError("");
                  } catch (e) {
                    setError(
                      e instanceof Error ? e.message : "삭제하지 못했어요.",
                    );
                  }
                }}
                aria-label={`${item.briefing.symbol} 저장 취소`}
              >
                저장 취소
              </button>
            </article>
          ))}
        </div>
      ) : (
        !saved.error &&
        publications.items.length === 0 &&
        daily.items.length === 0 &&
        !publications.error && (
          <div className="saved-empty">
            <h2>아직 저장한 인사이트가 없어요.</h2>
            <p>읽다가 다시 보고 싶은 내용이 있다면 저장해 두세요.</p>
            <Link to="/insights">인사이트 둘러보기 →</Link>
          </div>
        )
      )}
      {!id && publications.items.length > 0 && (
        <div className="saved-list">
          {publications.items.map((item) => (
            <article key={item.id}>
              <Link to={`/saved/${item.id}`}>
                <span>
                  {item.insight.symbol} · {item.insight.reportPeriod.label}
                </span>
                <h2>{item.insight.title}</h2>
                <small>
                  버전 {item.insight.revision} · 저장{" "}
                  {new Date(item.savedAt).toLocaleDateString("ko-KR")}
                </small>
              </Link>
              <button
                onClick={() => {
                  try {
                    removePublication(item.id);
                    setError("");
                  } catch {
                    setError("저장 취소를 완료하지 못했어요.");
                  }
                }}
                aria-label={`${item.insight.symbol} 저장 취소`}
              >
                저장 취소
              </button>
            </article>
          ))}
        </div>
      )}
      {!id && <DailySavedList />}
    </section>
  );
}
