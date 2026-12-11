import { afterEach, expect, it, vi } from "vitest";
import { getDaily, getDailyPublication } from "./api";
import { dailyFixture } from "./test-fixture";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("같은 Java API에서 인증 정보 없이 승인 결과만 읽는다", async () => {
  vi.stubEnv(
    "VITE_INSTRUMENTS_API_BASE_URL",
    "https://api.example.test/api/v1/instruments",
  );
  const fetch = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        schemaVersion: 1,
        symbol: "CAMT",
        sessionDate: "2026-10-29",
        status: "READY",
        briefing: dailyFixture,
      }),
    ),
  );
  vi.stubGlobal("fetch", fetch);
  expect(
    (await getDaily("CAMT", new AbortController().signal)).briefing
      ?.publicationId,
  ).toBe(dailyFixture.publicationId);
  expect(String(fetch.mock.calls[0]?.[0])).toBe(
    "https://api.example.test/api/v1/daily-briefings/CAMT",
  );
  expect(fetch.mock.calls[0]?.[1]).toMatchObject({
    credentials: "omit",
    cache: "no-store",
  });
});
it("미공개 고정 링크·다른 버전·서버 오류를 구분한다", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", fetch);
  expect(
    await getDailyPublication(
      "CAMT",
      dailyFixture.publicationId,
      new AbortController().signal,
    ),
  ).toBeNull();
  fetch.mockResolvedValue(new Response(JSON.stringify(dailyFixture)));
  await expect(
    getDailyPublication(
      "SPCX",
      dailyFixture.publicationId,
      new AbortController().signal,
    ),
  ).rejects.toThrow();
  fetch.mockResolvedValue(new Response(null, { status: 503 }));
  await expect(
    getDaily("CAMT", new AbortController().signal),
  ).rejects.toThrow();
});
