import { Link, useParams } from "react-router";
import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { PublishedInsights } from "../features/insights/PublishedInsights";
import { structuredInsightsEnabled } from "../features/insights/api";

export function PublishedInsightPage() {
  const { symbol, publicationId } = useParams();
  return (
    <InvestmentLayout symbol={symbol} detailView>
      <div className="desk-detail-bar">
        <Link to={`/assets/${symbol}`}>← 기업 인사이트</Link>
      </div>
      {symbol && publicationId && structuredInsightsEnabled(symbol) ? (
        <PublishedInsights
          key={`${symbol}:${publicationId}`}
          symbol={symbol}
          publicationId={publicationId}
        />
      ) : (
        <p>공개된 인사이트를 찾을 수 없어요.</p>
      )}
    </InvestmentLayout>
  );
}
