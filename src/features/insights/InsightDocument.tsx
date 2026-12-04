import { useEffect, useRef, useState } from "react";
import type { Insight } from "./contract";
import styles from "./InsightDocument.module.css";

const kindLabels = {
  FACT: "확인한 사실",
  INTERPRETATION: "해석",
  MANAGEMENT_GUIDANCE: "회사 전망",
  UNKNOWN: "확인할 부분",
};
const basis = { GAAP: "GAAP", NON_GAAP: "non-GAAP", OPERATIONAL: "사업 지표" };
function period(fact: Insight["facts"][number]) {
  return fact.periodStart
    ? `${fact.periodStart} ~ ${fact.periodEnd}`
    : `${fact.periodEnd} 기준`;
}

export function InsightDocument({ insight }: { insight: Insight }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [allMetrics, setAllMetrics] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);
  const openSource = (id: string, button: HTMLButtonElement) => {
    trigger.current = button;
    setSelected(id);
  };
  const facts = new Map(insight.facts.map((fact) => [fact.id, fact]));
  const evidence = new Map(insight.evidence.map((item) => [item.id, item]));
  const source = selected ? evidence.get(selected) : undefined;
  const refs = (ids: string[]) =>
    ids.map((id) => (
      <button
        type="button"
        key={id}
        className={styles.reference}
        aria-expanded={selected === id}
        aria-controls="insight-evidence"
        onClick={(event) => openSource(id, event.currentTarget)}
      >
        근거 {insight.evidence.findIndex((item) => item.id === id) + 1}
      </button>
    ));
  if (insight.status === "WITHDRAWN")
    return (
      <section className={styles.document}>
        <h2>공개가 철회된 인사이트입니다.</h2>
        <p>이 버전의 본문은 제공하지 않습니다.</p>
        {insight.withdrawalReason && <p>{insight.withdrawalReason}</p>}
      </section>
    );
  return (
    <article className={styles.document}>
      {import.meta.env.DEV && insight.fixture && (
        <p className={styles.review} role="note">
          화면·데이터 규격 검토본 · 공개 승인 전 · AI 생성 결과 아님
        </p>
      )}
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          {insight.company} · {insight.symbol} / {insight.reportPeriod.label}
        </p>
        <h2>{insight.title}</h2>
        <p className={styles.meta}>
          보고 기간 {insight.reportPeriod.start} ~ {insight.reportPeriod.end}
          {insight.sourceDate && (
            <>
              {" "}
              · 자료 발표일 <time>{insight.sourceDate}</time>
            </>
          )}
        </p>
      </header>
      <section className={styles.section} aria-labelledby="financial-results">
        <h3 id="financial-results">주요 실적</h3>
        <p className={styles.description}>
          같은 지표의 전년 동기를 비교합니다. 각 값에서 기간과 근거를
          확인하세요.
        </p>
        <div className={styles.tableWrap}>
          <table>
            <caption className={styles.srOnly}>
              {insight.company} 주요 실적 전년 동기 비교
            </caption>
            <thead>
              <tr>
                <th scope="col">지표</th>
                <th scope="col">이번 기간</th>
                <th scope="col">전년 동기</th>
                <th scope="col">변화</th>
              </tr>
            </thead>
            <tbody>
              {insight.comparisons
                .slice(0, allMetrics ? undefined : 8)
                .map((row) => {
                  const current = facts.get(row.currentFactId)!;
                  const previous = row.previousFactId
                    ? facts.get(row.previousFactId)
                    : undefined;
                  return (
                    <tr key={row.currentFactId}>
                      <th scope="row">
                        {row.label}
                        <small>{basis[current.basis]}</small>
                      </th>
                      {[current, previous].map((fact, index) => (
                        <td key={index}>
                          {fact ? (
                            <>
                              <button
                                className={styles.valueButton}
                                onClick={(event) =>
                                  openSource(
                                    fact.evidenceIds[0]!,
                                    event.currentTarget,
                                  )
                                }
                              >
                                {fact.display}
                              </button>
                              <small>{period(fact)}</small>
                              {refs(fact.evidenceIds)}
                            </>
                          ) : (
                            <span>확인된 비교값 없음</span>
                          )}
                        </td>
                      ))}
                      <td>
                        {row.change ? (
                          <>
                            <strong>{row.change.display}</strong>
                            <small>
                              {row.change.operation.startsWith("(current-")
                                ? "공시 수치로 계산 · 소수 첫째 자리 반올림"
                                : row.change.display.endsWith("%p")
                                  ? "퍼센트포인트 차이"
                                  : "전년 동기 비교"}
                            </small>
                          </>
                        ) : (
                          <span>계산 가능한 변화 없음</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        {insight.comparisons.length > 8 && (
          <button
            className={styles.close}
            onClick={() => setAllMetrics(!allMetrics)}
          >
            {allMetrics
              ? "주요 지표만 보기"
              : `추가 지표 ${insight.comparisons.length - 8}개 보기`}
          </button>
        )}
      </section>
      {insight.sections.map((section) => (
        <section className={styles.section} key={section.id}>
          <h3>{section.title}</h3>
          {section.claims.map((claim) => (
            <div className={styles.claim} key={claim.id}>
              <span className={styles.kind} data-kind={claim.kind}>
                {kindLabels[claim.kind]}
              </span>
              <p>{claim.text}</p>
              {claim.factIds.some(
                (id) => facts.get(id)?.kind === "GUIDANCE",
              ) && (
                <ul className={styles.guidance}>
                  {claim.factIds
                    .map((id) => facts.get(id))
                    .filter((fact) => fact?.kind === "GUIDANCE")
                    .map((fact) => (
                      <li key={fact!.id}>
                        <strong>{fact!.display}</strong>
                        <small>{period(fact!)}</small>
                      </li>
                    ))}
                </ul>
              )}
              <div>{refs(claim.evidenceIds)}</div>
            </div>
          ))}
        </section>
      ))}
      <p className={styles.description}>
        숫자나 ‘근거’를 누르면 해당 값과 문장의 원문 위치를 확인할 수 있어요.
      </p>
      <dialog
        ref={dialog}
        className={styles.evidence}
        id="insight-evidence"
        aria-label="선택한 근거"
        onClose={() => {
          setSelected(null);
          trigger.current?.focus();
        }}
        onCancel={() => setSelected(null)}
      >
        {source ? (
          <>
            <p className={styles.eyebrow}>선택한 근거</p>
            <h3>{source.title}</h3>
            <p>{source.location}</p>
            <p className={styles.excerpt}>{source.excerpt}</p>
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              SEC 원문 열기 ↗
            </a>
            <button className={styles.close} onClick={() => setSelected(null)}>
              근거 접기
            </button>
          </>
        ) : (
          <p>
            표나 설명의 ‘근거’를 누르면 원문의 위치와 내용을 확인할 수 있어요.
          </p>
        )}
      </dialog>
      <footer className={styles.footer}>
        {insight.acceptedAt && <p>SEC 접수 {insight.acceptedAt}</p>}
        {insight.sourceCheckedAt && <p>자료 확인 {insight.sourceCheckedAt}</p>}
        {insight.publishedAt && <p>검토 후 공개 {insight.publishedAt}</p>}
        <p>
          원문{" "}
          {new Set(insight.evidence.map((item) => item.sourceVersionId)).size}개
          · 버전 {insight.revision}
        </p>
        <p>
          {insight.fixture
            ? "검토본의 날짜와 내용은 운영 공개 기록이 아닙니다."
            : `작성 ${insight.generatedAt}`}
        </p>
      </footer>
    </article>
  );
}
