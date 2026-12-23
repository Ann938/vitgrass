import type { Metadata, Viewport } from "next";
import { Commissioner, EB_Garamond, Lora, Manrope, Playfair_Display, Prata } from "next/font/google";
import { cities, site } from "@/content";
import "@/styles/globals.scss";

// Шрифты: заголовки — EB Garamond (29.11, антиква под логотип BODAI; было Montserrat Alternates),
// тексты и кнопки — Manrope (29.11: Inter в кнопках убран — два почти одинаковых гротеска были лишними). Файлы шрифтов лежат на сайте (next/font), к Google посетители не ходят.
const display = EB_Garamond({
  variable: "--font-display",
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
});
const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
});

// шрифт брендбука BODAI (гайдлайн, стр. 15): заголовки Commissioner Medium, текст Regular — тест на /font (27.11)
const comm = Commissioner({
  variable: "--font-comm",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
});

// тест 28.11: заголовки антиквой «как в логотипе» (логотип BODAI — контрастная антиква с засечками), текст — Commissioner
const lora = Lora({ variable: "--font-lora", subsets: ["latin", "cyrillic"], weight: ["500", "600"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin", "cyrillic"], weight: ["500", "600"] });
const prata = Prata({ variable: "--font-prata", subsets: ["latin", "cyrillic"], weight: ["400"] });

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

// 29.11 SEO: абсолютные ссылки (canonical, og:image) — от адреса будущего домена
const SITE = (process.env.SITE_URL || "https://bodai-vitgrass.ru").replace(/\/+$/, "");
const description = site.description.replace("{N}", String(cities.items.length));

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  robots:
    process.env.PAGES_EXPORT === "1" && process.env.SITE_INDEXABLE !== "1"
      ? { index: false, follow: false }
      : undefined,
  title: site.title,
  description,
  alternates: { canonical: "/" },
  icons: {
    icon: { url: `${base}/img/bodai/favicon-128.png`, sizes: "128x128", type: "image/png" },
  },
  openGraph: { title: site.title, description, type: "website", locale: "ru_RU", siteName: "BODAI", url: "/", images: [{ url: "/og/home.jpg", width: 1200, height: 630 }] },
};

export const viewport: Viewport = {
  themeColor: "#f3f3f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${display.variable} ${sans.variable} ${comm.variable} ${lora.variable} ${playfair.variable} ${prata.variable}`}>
      <body>{children}</body>
    </html>
  );
}
