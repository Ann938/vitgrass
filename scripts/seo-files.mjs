// robots.txt и sitemap.xml статичными файлами (29.11). Раньше были robots.ts/sitemap.ts, но им нужен
// `dynamic = "force-static"` для статической сборки, а он ломает dev-сервер (cacheComponents).
// Запуск: node scripts/seo-files.mjs <папка> [--closed]
//   --closed — черновик (GitHub Pages): весь сайт закрыт от поиска.
// Для своего домена: SITE_URL=https://домен node scripts/seo-files.mjs public
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const [, , dir = "public", flag] = process.argv;
const SITE = (process.env.SITE_URL || "https://bodai-vitgrass.ru").replace(/\/$/, "");
// страницы для поиска; черновики (/test-*, /font*, /vitrina-* и т. п.) — закрыты
const PAGES = [
  ["/", "weekly", "1"],
  ["/sok-vitgrass/", "monthly", "0.9"],
  ["/sublimirovannyj-sok/", "monthly", "0.9"],
  ["/muka-fioletovaya/", "monthly", "0.9"],
];
// страницы городов (29.11): названия — из src/content.ts, адрес — как citySlug() там же
import { readFileSync } from "node:fs";
const TR = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
const slug = (n) => n.toLowerCase().split("").map((ch) => (ch in TR ? TR[ch] : /[a-z0-9]/.test(ch) ? ch : "-")).join("").replace(/-+/g, "-").replace(/^-|-$/g, "");
const names = [...readFileSync("src/content.ts", "utf8").matchAll(/\{ name: "([^"]+)", loc: "/g)].map((m) => m[1]);
for (const n of names) PAGES.push([`/gorod/${slug(n)}/`, "monthly", "0.7"]);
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
