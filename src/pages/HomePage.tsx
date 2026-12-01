import { Link } from "react-router";
import { useCatalog } from "../features/market/catalog";
export function HomePage() {
  const catalog = useCatalog();
  return (
    <section className="welcome-page">
      <div className="welcome-copy">
        <p className="welcome-label">SHOCKGRAPH</p>
        <h1>
          관심 있는 기업부터
          <br />
          살펴보세요.
        </h1>
        <p className="welcome-description">
          공시를 읽고, 필요한 내용은 저장해 두세요.
          <br />
          다른 투자자의 생각도 같은 곳에서 나눌 수 있어요.
        </p>
        <div className="welcome-actions">
          <Link className="welcome-primary" to="/insights">
            기업 둘러보기 <span aria-hidden="true">→</span>
          </Link>
          <Link to="/watchlist">내 관심 기업</Link>
        </div>
      </div>
      <section className="welcome-companies" aria-label="시작할 기업">
        <header>
          <h2>어떤 기업을 보고 계세요?</h2>
          <span>지원 기업</span>
        </header>
        {catalog.loading && <p role="status">기업을 불러오고 있어요.</p>}
        {catalog.error && (
          <>
            <p role="status">기업 목록을 확인하지 못했어요.</p>
            <button onClick={() => void catalog.retry()}>다시 확인</button>
          </>
        )}
        {catalog.instruments
          .filter((i) => i.featured)
          .map((item) => (
            <Link key={item.symbol} to={`/assets/${item.symbol}`}>
              <span className="desk-monogram">{item.symbol[0]}</span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.symbol}</small>
              </span>
              <span className="welcome-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
      </section>
    </section>
  );
}
