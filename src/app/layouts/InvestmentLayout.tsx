import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useCatalog } from "../../features/market/catalog";
import styles from "./InvestmentLayout.module.css";
export function InvestmentLayout({
  symbol,
  children,
  detailView = false,
}: {
  symbol?: string | undefined;
  children: ReactNode;
  detailView?: boolean;
}) {
  const catalog = useCatalog();
  const location = useLocation();
  const detail =
    detailView ||
    location.pathname.startsWith("/assets/") ||
    location.pathname.startsWith("/rooms/");
  return (
    <div className={styles.workspace}>
      <header className={styles.title}>
        <h1>인사이트</h1>
        <span>기업을 고르고, 읽고, 대화하세요.</span>
      </header>
      <div
        className={styles.grid}
        data-detail={detail && !catalog.error && !catalog.loading}
      >
        <section className={styles.catalog} aria-label="기업 목록">
          <div className={styles.listHeading}>
            <h2>기업 · 시장</h2>
            <span>인사이트와 채팅</span>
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
              .filter((i) => i.featured || i.discussion)
              .map((item) => (
                <Link
                  key={item.symbol}
                  to={
                    item.featured
                      ? `/assets/${item.symbol}`
                      : `/rooms/${item.symbol}`
                  }
                  className={styles.row}
                  aria-label={`${item.symbol} ${item.name}`}
                  aria-current={symbol === item.symbol ? "page" : undefined}
                >
                  <span className={styles.avatar}>{item.symbol[0]}</span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.symbol}</small>
                    <span className={styles.support}>
                      {item.featured
                        ? item.briefing
                          ? "인사이트"
                          : "인사이트 준비 중"
                        : "시장 채팅"}
                    </span>
                  </span>
                  <span className={styles.arrow}>→</span>
                </Link>
              ))}
          </div>
        </section>
        <div className={styles.main}>{children}</div>
      </div>
    </div>
  );
}
