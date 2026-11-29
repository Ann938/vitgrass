import type { Metadata, Viewport } from "next";
import { Commissioner, EB_Garamond, Inter, Lora, Manrope, Playfair_Display, Prata } from "next/font/google";
import { site } from "@/content";
import "@/styles/globals.scss";

// Шрифты: заголовки — EB Garamond (29.11, антиква под логотип BODAI; было Montserrat Alternates),
// тексты — Manrope, кнопки — Inter. Файлы шрифтов лежат на сайте (next/font), к Google посетители не ходят.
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
const btn = Inter({
  variable: "--font-btn",
  subsets: ["latin", "cyrillic"],
  weight: ["500"],
});

// шрифт брендбука BODAI (гайдлайн, стр. 15): заголовки Commissioner Medium, текст Regular — тест на /font (27.11)
const comm = Commissioner({
  variable: "--font-comm",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
});

// тест 28.11: заголовки антиквой «как в логотипе» (логотип BODAI — контрастная антиква с засечками), текст — Commissioner
const lora = Lora({ variable: "--font-lora", subsets: ["latin", "cyrillic"], weight: ["500", "600"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin", "cyrillic"], weight: ["500", "600"] });
const prata = Prata({ variable: "--font-prata", subsets: ["latin", "cyrillic"], weight: ["400"] });

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  // черновик на GitHub Pages не индексируется
  robots: process.env.PAGES_EXPORT === "1" ? { index: false, follow: false } : undefined,
  title: site.title,
  description: site.description,
  icons: { icon: `${base}/img/bodai/mark.png` },
  openGraph: { title: site.title, description: site.description, type: "website", locale: "ru_RU" },
};

export const viewport: Viewport = {
  themeColor: "#f3f3f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${display.variable} ${sans.variable} ${btn.variable} ${comm.variable} ${lora.variable} ${playfair.variable} ${prata.variable}`}>
      <body>{children}</body>
    </html>
  );
}
