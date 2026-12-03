import { Link, useParams, useSearchParams } from "react-router";
import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { InsightDocument } from "../features/insights/InsightDocument";
import { reviewInsights } from "../features/insights/fixtures";

export function InsightReviewPage() {
  const { symbol } = useParams();
  const [params] = useSearchParams();
  const insight =
    symbol === "CAMT" || symbol === "SPCX" ? reviewInsights[symbol] : null;
  return (
    <InvestmentLayout symbol={symbol} detailView>
      <nav className="desk-detail-bar" aria-label="검토 기업 선택">
        <Link to="/dev/insights/CAMT">캠텍 검토</Link>
        <Link to="/dev/insights/SPCX">스페이스X 검토</Link>
      </nav>
      {params.get("state") === "loading" ? (
        <p role="status">인사이트를 불러오고 있어요.</p>
      ) : params.get("state") === "error" ? (
        <p role="alert">
          인사이트를 불러오지 못했어요. 잠시 후 다시 확인해 주세요.
        </p>
      ) : params.get("state") === "empty" || !insight ? (
        <p role="status">아직 공개된 인사이트가 없어요.</p>
      ) : (
        <InsightDocument
          key={insight.symbol}
          insight={
            params.get("state") === "withdrawn"
              ? { ...insight, status: "WITHDRAWN" }
              : insight
          }
        />
      )}
    </InvestmentLayout>
  );
}
