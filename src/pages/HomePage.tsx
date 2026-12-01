import { InvestmentLayout } from "../app/layouts/InvestmentLayout";
import { useCatalog } from "../features/market/catalog";
import { AssetContent } from "./AssetPage";
export function HomePage() {
  const { instruments, loading, error } = useCatalog();
  const first =
    instruments.find((i) => i.featured && i.briefing) ??
    instruments.find((i) => i.featured);
  return (
    <InvestmentLayout symbol={first?.symbol}>
      {first ? (
        <AssetContent asset={first} />
      ) : (
        <section className="desk-empty">
          <h2>
            {loading
              ? "기업 정보를 불러오고 있어요"
              : error
                ? "기업 정보를 확인하지 못했어요"
                : "공개된 기업 정보가 없어요"}
          </h2>
        </section>
      )}
    </InvestmentLayout>
  );
}
