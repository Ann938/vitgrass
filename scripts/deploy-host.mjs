// Публикация на свой домен (хостинг Timeweb, 03.12.2026): статическая сборка в корень домена
// и загрузка по FTP. Сайт временный (сдача проекта по обучению) — по умолчанию закрыт от поиска.
//
// Доступ — в файле .env.host (в git не попадает):
//   SITE_URL=https://домен.ru
//   FTP_HOST=...   FTP_USER=...   FTP_PASSWORD=...   FTP_DIR=/домен.ru/public_html
// Запуск: npm run deploy:host                 — собрать и загрузить (закрыт от поиска)
//         npm run deploy:host -- --build-only — только собрать out/
//         npm run deploy:host -- --open       — открыть для поиска (когда сайт станет постоянным)
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const cfg = {};
if (existsSync(".env.host")) {
  for (const line of readFileSync(".env.host", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) cfg[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const get = (k) => process.env[k] || cfg[k];
const SITE = (get("SITE_URL") || "").replace(/\/$/, "");
if (!/^https?:\/\//.test(SITE)) throw new Error("Укажите SITE_URL=https://домен в .env.host");

const env = {
  ...process.env,
  PAGES_EXPORT: "1",
  NEXT_PUBLIC_BASE_PATH: "",
  SITE_URL: SITE,
  NEXT_PUBLIC_SITE_URL: SITE,
  NEXT_PUBLIC_SITE_ORIGIN: SITE,
};

// 1. Сборка
rmSync("out", { recursive: true, force: true });
const build = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { env, stdio: "inherit" });
if (build.status !== 0) process.exit(build.status ?? 1);
if (!existsSync("out/index.html")) throw new Error("Сборка не создала out/index.html");
spawnSync(process.execPath, ["scripts/seo-files.mjs", "out", ...(args.includes("--open") ? [] : ["--closed"])], {
  env,
  stdio: "inherit",
});
// копии данных предзагрузки под именами, которые запрашивает браузер (см. deploy-pages.mjs)
const walk = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) {
      for (const f of readdirSync(p, { withFileTypes: true })) if (f.isFile()) cpSync(join(p, f.name), `${p}.${f.name}`);
    } else walk(p);
  }
};
walk("out");
// Apache на Timeweb: своя страница 404, долгий кэш для скриптов и картинок
writeFileSync(
  "out/.htaccess",
  `ErrorDocument 404 /404.html
AddDefaultCharset utf-8
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType image/webp "access plus 1 month"
  ExpiresByType video/mp4 "access plus 1 month"
</IfModule>
`,
);
if (args.includes("--build-only")) {
  console.log(`собрано в out/ под ${SITE} (без загрузки)`);
  process.exit(0);
}

// 2. Загрузка по FTP (поверх; старые чанки _next остаются — открытые вкладки не сломаются)
const { Client } = await import("basic-ftp");
const ftp = new Client(60_000);
try {
  await ftp.access({
    host: get("FTP_HOST"),
    user: get("FTP_USER"),
    password: get("FTP_PASSWORD"),
    secure: get("FTP_SECURE") !== "0",
    secureOptions: { rejectUnauthorized: false },
  });
  await ftp.ensureDir(get("FTP_DIR") || "/public_html");
  await ftp.uploadFromDir("out");
  console.log(`опубликовано: ${SITE}/`);
} finally {
  ftp.close();
}
