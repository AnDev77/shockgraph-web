import { Link, Navigate, useParams } from "react-router";
import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { BriefingPanel } from "../features/briefing/BriefingPanel";
import { isRoomSymbol } from "../features/market/assets";
import { useCatalog, type Instrument } from "../features/market/catalog";
import { Watchlist } from "../features/watchlist/Watchlist";
import { TradingViewChart } from "../features/market/TradingViewChart";
export function AssetContent({
  asset,
  showChart = false,
}: {
  asset: Instrument;
  showChart?: boolean;
}) {
  const catalog = useCatalog();
  const chartUrl = asset.chartSymbol
    ? `https://www.tradingview.com/symbols/${asset.chartSymbol.replace(":", "-")}/`
    : null;
  return (
    <>
      <div className="desk-detail-bar">
        <span>기업 상세</span>
        <Link to="/" className="desk-back">
          ← 기업 목록
        </Link>
      </div>
      <header className="desk-company">
        <span className="desk-monogram">{asset.symbol[0]}</span>
        <div>
          <h2>{asset.name}</h2>
          <p>{asset.symbol}</p>
        </div>
      </header>
      <div className="desk-detail-heading">
        <h2>{asset.symbol}</h2>
        {catalog.connected && (
          <Watchlist instruments={catalog.instruments} selected={asset} />
        )}
      </div>
      <div className="desk-tabs">
        <a href="#briefing" aria-current="location">
          공시 요약
        </a>
        {showChart && chartUrl && <a href="#chart">차트</a>}
      </div>
      {asset.briefing ? (
        <BriefingPanel symbol={asset.symbol} />
      ) : (
        <section className="desk-empty" id="briefing" aria-label="AI 브리핑">
          <span className="desk-empty-label">공시 요약</span>
          <h2>아직 공개된 브리핑이 없어요</h2>
          <p>이 종목의 AI 브리핑은 아직 지원하지 않아요.</p>
          <p>공개된 요약이 준비되면 원문과 함께 제공할게요.</p>
        </section>
      )}
      {asset.investorUrl && (
        <section className="desk-source" aria-label="기업 공식 자료">
          <div>
            <strong>기업 공식 자료</strong>
            <p>{asset.name} 투자자 정보</p>
          </div>
          <a href={asset.investorUrl} target="_blank" rel="noopener noreferrer">
            공식 IR 열기 ↗
          </a>
        </section>
      )}
      {asset.discussion && isRoomSymbol(asset.symbol) && (
        <div className="desk-related">
          <Link to={`/rooms/${asset.symbol}`}>
            {asset.symbol} 토론방 미리보기 →
          </Link>
          <Link to={`/assets/${asset.symbol}/evidence`}>
            {asset.symbol} 발표 근거 보기 →
          </Link>
        </div>
      )}
      {showChart && asset.chartSymbol && chartUrl && (
        <section
          className="desk-chart"
          id="chart"
          aria-labelledby="chart-title"
        >
          <div className="panel-title">
            <h2 id="chart-title">주가 차트</h2>
            <span>TradingView 제공</span>
          </div>
          <TradingViewChart
            symbol={asset.symbol}
            chartSymbol={asset.chartSymbol}
          />
          <p className="chart-caption">
            차트 데이터와 표시 지연은 TradingView 및 거래소 기준입니다.{" "}
            <a href={chartUrl} target="_blank" rel="noopener noreferrer">
              차트가 보이지 않으면 TradingView에서 보기 ↗
            </a>
          </p>
        </section>
      )}
    </>
  );
}
export function AssetPage() {
  const { symbol } = useParams();
  const catalog = useCatalog();
  if (catalog.loading || (catalog.error && !catalog.instruments.length))
    return (
      <InvestmentLayout>
        <section className="desk-empty">
          <h2>종목 상세</h2>
          <p>
            {catalog.loading
              ? "종목을 불러오고 있어요."
              : "종목 정보를 확인하지 못했어요."}
          </p>
        </section>
      </InvestmentLayout>
    );
  const asset = catalog.instruments.find((i) => i.symbol === symbol);
  if (!asset) return <Navigate to="/" replace />;
  return (
    <InvestmentLayout symbol={asset.symbol}>
      <AssetContent key={asset.symbol} asset={asset} showChart />
    </InvestmentLayout>
  );
}
