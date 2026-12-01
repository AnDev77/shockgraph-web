import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { SessionProvider } from "../features/auth/session";
import { AuthNav } from "../features/auth/AuthNav";
import { useCatalog } from "../features/market/catalog";

import "../shared/styles/tokens.css";
import "./workspace.css";
function Workspace() {
  const { hash, pathname } = useLocation();
  const [search, setSearch] = useState("");
  const catalog = useCatalog();
  const results = search.trim()
    ? catalog.instruments.filter((i) =>
        `${i.symbol} ${i.name}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
      )
    : [];
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, pathname]);
  return (
    <div className="desk-app investment-workspace">
      <a className="skip-link" href="#main">
        본문으로 이동
      </a>
      <header className="desk-header">
        <Brand />
        <div className="desk-search">
          <label htmlFor="company-search">기업 검색</label>
          <input
            id="company-search"
            type="search"
            autoComplete="off"
            placeholder="기업명 또는 티커 검색"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search.trim() && (
            <div className="desk-search-results">
              <p>
                {catalog.loading
                  ? "불러오는 중"
                  : catalog.error
                    ? "기업 목록을 확인하지 못했어요"
                    : !results.length
                      ? "지원하는 기업이 없어요"
                      : "지원 종목"}
              </p>
              {results.map((i) => (
                <Link
                  key={i.symbol}
                  to={`/assets/${i.symbol}`}
                  onClick={() => setSearch("")}
                >
                  {i.name}
                  <span>{i.symbol}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <AuthNav />
      </header>
      <div className="desk-shell">
        <nav className="desk-sidebar" aria-label="주요 메뉴">
          <NavLink to="/" end>
            <DeskIcon kind="insights" />홈
          </NavLink>
          <NavLink
            to="/insights"
            className={({ isActive }) =>
              isActive ||
              pathname.startsWith("/assets/") ||
              pathname.startsWith("/rooms/")
                ? "active"
                : ""
            }
          >
            <DeskIcon kind="insights" />
            인사이트
          </NavLink>
          <NavLink to="/saved">
            <DeskIcon kind="bookmark" />
            저장한 인사이트
          </NavLink>
          <NavLink to="/watchlist">
            <DeskIcon kind="bookmark" />
            관심 기업
          </NavLink>
        </nav>
        <main id="main" className="desk-body">
          <Outlet />
        </main>
      </div>
      <footer className="desk-footer">
        ShockGraph<span>기업 투자정보와 투자자 대화</span>
      </footer>
    </div>
  );
}
export function AppLayout() {
  return (
    <SessionProvider>
      <Workspace />
    </SessionProvider>
  );
}
function DeskIcon({ kind }: { kind: "insights" | "chat" | "bookmark" }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "insights" ? (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      ) : kind === "chat" ? (
        <path d="M21 11a9 9 0 0 1-9 9H4l-2 2V11a9 9 0 0 1 19 0Z" />
      ) : (
        <path d="M6 3h12v18l-6-4-6 4V3Z" />
      )}
    </svg>
  );
}
export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link
      className={small ? "wordmark small" : "wordmark"}
      to="/"
      aria-label="ShockGraph 홈"
    >
      <span className="desk-logo" aria-hidden="true">
        ϟ
      </span>
      shockgraph<span className="desk-brand-dot">.</span>
    </Link>
  );
}
