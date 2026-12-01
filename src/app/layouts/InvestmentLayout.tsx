import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useCatalog } from "../../features/market/catalog";
import styles from "./InvestmentLayout.module.css";
export function InvestmentLayout({
  symbol,
  children,
}: {
  symbol?: string | undefined;
  children: ReactNode;
}) {
  const catalog = useCatalog();
  const detail = useLocation().pathname.startsWith("/assets/");
  return (
    <div className={styles.workspace}>
      <header className={styles.title}>
        <h1>기업 인사이트</h1>
        <span>기업 정보 · 공시 요약</span>
      </header>
      <div
        className={styles.grid}
        data-detail={detail && !catalog.error && !catalog.loading}
      >
        <section className={styles.catalog} aria-label="기업 목록">
          <div className={styles.listHeading}>
            <h2>기업</h2>
            <span>지원 기업</span>
          </div>
          {catalog.loading && <p role="status">종목 목록을 불러오고 있어요.</p>}
          {catalog.error && (
            <>
              <p role="status">종목 목록을 확인하지 못했어요.</p>
              <button onClick={() => void catalog.retry()}>다시 확인</button>
            </>
          )}
          <div role="group" aria-label="종목 선택">
            {catalog.instruments
              .filter((i) => i.featured)
              .map((item) => (
                <Link
                  key={item.symbol}
                  to={`/assets/${item.symbol}`}
                  className={styles.row}
                  aria-label={`${item.symbol} ${item.name}`}
                  aria-current={symbol === item.symbol ? "page" : undefined}
                >
                  <span className={styles.avatar}>{item.symbol[0]}</span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.symbol}</small>
                    <span className={styles.support}>
                      {item.briefing
                        ? "공시 요약 제공"
                        : "기업 정보 · 공시 요약 준비 중"}
                    </span>
                  </span>
                  <span className={styles.arrow}>→</span>
                </Link>
              ))}
          </div>
          <section className={styles.market}>
            <h2>시장 채팅</h2>
            {catalog.instruments
              .filter((i) => i.discussion && !i.featured)
              .map((item) => (
                <Link key={item.symbol} to={`/rooms/${item.symbol}`}>
                  {item.symbol}
                  <span>{item.name}</span>
                  <span>↗</span>
                </Link>
              ))}
          </section>
        </section>
        <div className={styles.main}>{children}</div>
      </div>
    </div>
  );
}
