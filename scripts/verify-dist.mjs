import { readFile, stat, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { stdout } from "node:process";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = await readFile(join(root, "dist/index.html"), "utf8");
const references = [
  ...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g),
].map((match) => match[1]);

for (const extension of [".js", ".css"]) {
  if (!references.some((path) => path.endsWith(extension))) {
    throw new Error(`빌드 HTML에서 ${extension} 자산을 찾지 못했습니다.`);
  }
}

for (const reference of references) {
  if (!reference) continue;
  const asset = await stat(join(root, "dist", reference.slice(1)));
  if (!asset.isFile() || asset.size === 0) {
    throw new Error(`빌드 자산이 없거나 비어 있습니다: ${reference}`);
  }
}

stdout.write(`빌드 HTML과 참조 자산 ${references.length}개를 확인했습니다.\n`);

// Dev routes and editorial fixtures must never ship in the public bundle.
for (const name of await readdir(join(root, "dist/assets"))) {
  if (!name.endsWith(".js")) continue;
  const code = await readFile(join(root, "dist/assets", name), "utf8");
  if (
    [
      "review-camt-q3-2026",
      "review-spcx-q3-2026",
      "/dev/insights/",
      "Synthetic company update",
      "시험용 기업 소식과 주가 흐름",
      "화면·데이터 규격 검토본",
    ].some((marker) => code.includes(marker))
  ) {
    throw new Error(`개발용 인사이트가 공개 빌드에 포함됐습니다: ${name}`);
  }
}
stdout.write("개발용 인사이트 fixture의 공개 빌드 제외를 확인했습니다.\n");
