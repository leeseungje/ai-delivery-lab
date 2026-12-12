import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const disabledRoutes = [
  resolve("src/app/api/customize/route.ts"),
  resolve("src/app/api/runs/route.ts"),
  resolve("src/app/api/openapi/route.ts"),
];
const staticRoutes = [
  resolve("src/app/api/openapi.json/route.ts"),
  resolve("src/app/api/health/route.ts"),
];
const originalStaticRoutes = new Map();

if (disabledRoutes.some((path) => !existsSync(path) || existsSync(`${path}.pages-disabled`)) || staticRoutes.some((path) => !existsSync(path))) {
  throw new Error("Pages 빌드 전에 API route 상태를 확인해 주세요.");
}

disabledRoutes.forEach((path) => renameSync(path, `${path}.pages-disabled`));

try {
  for (const path of staticRoutes) {
    const source = readFileSync(path, "utf8");
    const getHandler = "export function GET()";
    if (!source.includes(getHandler)) throw new Error(`GET handler를 찾을 수 없습니다: ${path}`);
    originalStaticRoutes.set(path, source);
    writeFileSync(path, source.replace(getHandler, `export const dynamic = "force-static";\n\n${getHandler}`));
  }

  const isWindows = process.platform === "win32";
  const command = isWindows ? process.env.ComSpec ?? "cmd.exe" : "pnpm";
  const args = isWindows ? ["/d", "/s", "/c", "pnpm exec next build"] : ["exec", "next", "build"];
  const result = spawnSync(command, args, {
    env: {
      ...process.env,
      GITHUB_PAGES: "true",
      NEXT_PUBLIC_GITHUB_PAGES: "true",
      NEXT_PUBLIC_BASE_PATH: "/ai-delivery-lab",
    },
    stdio: "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
  if (result.status === 0) writeFileSync(resolve("out/.nojekyll"), "");
} finally {
  for (const [path, source] of originalStaticRoutes) writeFileSync(path, source);
  disabledRoutes.forEach((path) => renameSync(`${path}.pages-disabled`, path));
}
