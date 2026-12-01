import { Navigate, useParams } from "react-router";
import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { isAssetSymbol, isRoomSymbol } from "../features/market/assets";
import { useCatalog } from "../features/market/catalog";
import { AssetContent } from "./AssetPage";
export function RoomPage() {
  const { symbol } = useParams();
  const catalog = useCatalog();
  if (!isRoomSymbol(symbol))
    return (
      <Navigate
        to={isAssetSymbol(symbol) ? `/assets/${symbol}` : "/insights"}
        replace
      />
    );
  const asset = catalog.instruments.find((i) => i.symbol === symbol);
  return (
    <InvestmentLayout symbol={symbol}>
      {asset ? (
        <AssetContent asset={asset} conversation />
      ) : (
        <p role="status">
          {catalog.loading
            ? "기업 정보를 불러오고 있어요."
            : "종목 정보를 확인하지 못했어요."}
        </p>
      )}
    </InvestmentLayout>
  );
}
