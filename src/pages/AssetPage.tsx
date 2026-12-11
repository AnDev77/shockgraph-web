import { Link, Navigate, useParams } from "react-router";
import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { BriefingPanel } from "../features/briefing/BriefingPanel";
import { isRoomSymbol } from "../features/market/assets";
import { useCatalog, type Instrument } from "../features/market/catalog";
import { Watchlist } from "../features/watchlist/Watchlist";
import { RoomConversation } from "../features/chat/Conversation";
import { PublishedInsights } from "../features/insights/PublishedInsights";
import { structuredInsightsEnabled } from "../features/insights/api";
import { DailyPanel } from "../features/daily/DailyPanel";
export function AssetContent({
  asset,
  conversation = false,
}: {
  asset: Instrument;
  conversation?: boolean;
}) {
  const catalog = useCatalog();
  const supported = asset.discussion && isRoomSymbol(asset.symbol);
  const legacy = asset.briefing ? (
    <BriefingPanel key={asset.symbol} symbol={asset.symbol} />
  ) : (
    <section className="desk-empty" aria-label="공시 요약">
      <h3>아직 공개된 인사이트가 없어요.</h3>
      <p>공시 요약이 공개되면 이곳에서 확인할 수 있어요.</p>
    </section>
  );
  return (
    <>
      <div className="desk-detail-bar">
        <span>기업 정보</span>
        <Link to="/insights" className="desk-back">
          ← 목록으로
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
        {catalog.connected && !conversation && (
          <Watchlist instruments={catalog.instruments} selected={asset} />
        )}
      </div>
      <nav className="desk-tabs" aria-label={`${asset.symbol} 콘텐츠`}>
        <Link
          to={`/assets/${asset.symbol}`}
          aria-current={!conversation ? "page" : undefined}
        >
          인사이트
        </Link>
        <Link
          to={
            supported
              ? `/rooms/${asset.symbol}`
              : `/assets/${asset.symbol}?view=chat`
          }
          aria-current={conversation ? "page" : undefined}
        >
          채팅
        </Link>
      </nav>
      {conversation ? (
        supported && isRoomSymbol(asset.symbol) ? (
          <RoomConversation key={asset.symbol} symbol={asset.symbol} />
        ) : (
          <section className="conversation-unavailable">
            <h3>이 기업의 채팅은 아직 열리지 않았어요.</h3>
            <p>목록에서 QQQ·SPY를 선택하면 시장 이야기를 나눌 수 있어요.</p>
          </section>
        )
      ) : (
        <>
          <DailyPanel key={`daily-${asset.symbol}`} symbol={asset.symbol} />
          {structuredInsightsEnabled(asset.symbol) ? (
            <PublishedInsights
              key={asset.symbol}
              symbol={asset.symbol}
              fallback={legacy}
            />
          ) : (
            legacy
          )}
          {asset.investorUrl && (
            <section className="desk-source" aria-label="기업 공식 자료">
              <div>
                <strong>기업 공식 자료</strong>
                <p>{asset.name} 투자자 정보</p>
              </div>
              <a
                href={asset.investorUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                공식 IR 열기 ↗
              </a>
            </section>
          )}
        </>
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
          <h2>기업 정보</h2>
          <p>
            {catalog.loading
              ? "기업을 불러오고 있어요."
              : "기업 정보를 확인하지 못했어요."}
          </p>
        </section>
      </InvestmentLayout>
    );
  const asset = catalog.instruments.find((i) => i.symbol === symbol);
  if (!asset) return <Navigate to="/insights" replace />;
  return (
    <InvestmentLayout symbol={asset.symbol}>
      <AssetView asset={asset} />
    </InvestmentLayout>
  );
}
import { useSearchParams } from "react-router";
function AssetView({ asset }: { asset: Instrument }) {
  const [params] = useSearchParams();
  return (
    <AssetContent asset={asset} conversation={params.get("view") === "chat"} />
  );
}
