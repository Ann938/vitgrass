// robots.txt и sitemap.xml статичными файлами (29.11). Раньше были robots.ts/sitemap.ts, но им нужен
// `dynamic = "force-static"` для статической сборки, а он ломает dev-сервер (cacheComponents).
// Запуск: node scripts/seo-files.mjs <папка> [--closed]
//   --closed — черновик (GitHub Pages): весь сайт закрыт от поиска.
// Для своего домена: SITE_URL=https://домен node scripts/seo-files.mjs public
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const [, , dir = "public", flag] = process.argv;
const SITE = (process.env.SITE_URL || "https://vitgrassalina.ru").replace(/\/$/, "");
// страницы для поиска; черновики (/test-*, /font*, /vitrina-* и т. п.) — закрыты
const PAGES = [
  ["/", "weekly", "1"],
  ["/sok-vitgrass/", "monthly", "0.9"],
  ["/sublimirovannyj-sok/", "monthly", "0.9"],
  ["/muka-fioletovaya/", "monthly", "0.9"],
];
const DRAFTS = ["/font", "/stats/", "/gallery/", "/concepts/", "/test-", "/karta/", "/staraya-glavnaya/", "/vitrina-"];

const robots =
  flag === "--closed"
    ? "User-Agent: *\nDisallow: /\n"
    : `User-Agent: *\nAllow: /\n${DRAFTS.map((d) => `Disallow: ${d}`).join("\n")}\n\nSitemap: ${SITE}/sitemap.xml\n`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(([u, f, p]) => `<url><loc>${SITE}${u}</loc><changefreq>${f}</changefreq><priority>${p}</priority></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(dir, "robots.txt"), robots);
writeFileSync(join(dir, "sitemap.xml"), sitemap);
console.log(`robots.txt и sitemap.xml → ${dir}${flag === "--closed" ? " (закрыто от поиска)" : ""}`);
