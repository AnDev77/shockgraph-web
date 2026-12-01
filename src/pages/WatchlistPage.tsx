import { Link } from "react-router";
import { Watchlist } from "../features/watchlist/Watchlist";
import { watchlistEnabled } from "../features/watchlist/api";
import { useCatalog } from "../features/market/catalog";
export function WatchlistPage() {
  const catalog = useCatalog();
  return (
    <div className="desk-page">
      <h1>관심 기업</h1>
      <p className="desk-muted">관심 등록한 기업의 정보를 확인하세요.</p>
      {watchlistEnabled() ? (
        <Watchlist instruments={catalog.instruments} />
      ) : (
        <section className="desk-empty">
          <h2>관심 저장 준비 중</h2>
          <p>계정별 저장 기능이 연결되면 사용할 수 있어요.</p>
        </section>
      )}
      <Link to="/">기업 둘러보기 →</Link>
    </div>
  );
}
