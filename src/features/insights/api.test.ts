import { afterEach, expect, it, vi } from "vitest";
import { getInsight, listInsights } from "./api";
import { reviewInsights } from "./fixtures";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("같은 Java API에서 공개본만 읽는다", async () => {
  vi.stubEnv(
    "VITE_INSTRUMENTS_API_BASE_URL",
    "https://api.example.test/api/v1/instruments",
  );
  const data = { ...reviewInsights.CAMT, fixture: false, status: "PUBLISHED" };
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify([data])));
  vi.stubGlobal("fetch", fetch);
  expect(
    (await listInsights("CAMT", new AbortController().signal))[0]
      ?.publicationId,
  ).toBe(data.publicationId);
  expect(String(fetch.mock.calls[0]?.[0])).toBe(
    "https://api.example.test/api/v2/instruments/CAMT/insights",
  );
  fetch.mockResolvedValue(new Response(JSON.stringify([reviewInsights.CAMT])));
  await expect(
    listInsights("CAMT", new AbortController().signal),
  ).rejects.toThrow();
});
it("미공개 고정 링크와 다른 기업 응답을 거부한다", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", fetch);
  expect(
    await getInsight("CAMT", "absent", new AbortController().signal),
  ).toBeNull();
  fetch.mockResolvedValue(
    new Response(
      JSON.stringify({
        ...reviewInsights.SPCX,
        fixture: false,
        status: "PUBLISHED",
      }),
    ),
  );
  await expect(
    getInsight("CAMT", "other", new AbortController().signal),
  ).rejects.toThrow();
});
