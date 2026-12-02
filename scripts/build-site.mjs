import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const docsDist = path.join(root, "docs-site", ".vitepress", "dist");
const appDist = path.join(root, "dist");
const siteDist = path.join(root, "dist-site");
// 文档站挂在 /docs/，应用直接占用站点根路径
const rawDocsBase = process.env.DOCS_BASE || "/docs/";
const docsBase = rawDocsBase.endsWith("/") ? rawDocsBase : `${rawDocsBase}/`;
const appBase = "/";

/** 构建阶段使用的 npm 入口；Windows 下 .cmd 需要 shell 解析 */
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const run = (args, extraEnv) => {
  const result = spawnSync(npm, args, {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
    shell: process.platform === "win32"
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
};

const ensureDir = (target) => fs.mkdirSync(target, { recursive: true });

console.log("[site] 构建文档站");
run(["run", "docs:build"], {
  DOCS_BASE: docsBase,
  VITE_DEMO_APP_URL: appBase
});

console.log("[site] 构建 Mock 应用");
run(["run", "build"], {
  VITE_APP_BASE: appBase,
  VITE_USE_MOCK: "true"
});

console.log("[site] 组装静态站点");
fs.rmSync(siteDist, { recursive: true, force: true });
ensureDir(siteDist);
fs.cpSync(docsDist, path.join(siteDist, "docs"), { recursive: true });
fs.cpSync(appDist, siteDist, { recursive: true });

// 文档站的 404 页放到站点根，未匹配的文档地址仍可展示统一错误页。
const docs404 = path.join(docsDist, "404.html");
if (fs.existsSync(docs404)) {
  fs.copyFileSync(docs404, path.join(siteDist, "404.html"));
}

// 应用深链由 Worker 回退到根入口；/docs/ 保持文档站自身路由。
console.log(`[site] 输出 ${siteDist}`);
