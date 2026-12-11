import { Link, useParams } from "react-router";
import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { DailyPanel } from "../features/daily/DailyPanel";

export function DailyPublicationPage() {
  const { symbol, publicationId } = useParams();
  return (
    <InvestmentLayout symbol={symbol} detailView>
      <Link to={`/assets/${symbol}`}>← 기업 인사이트</Link>
      {symbol && publicationId && (
        <DailyPanel symbol={symbol} publicationId={publicationId} />
      )}
    </InvestmentLayout>
  );
}
