import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 28.11: заголовки — антиква Playfair Display (как в логотипе BODAI), текст — Commissioner из брендбука
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Шрифт 2 — Playfair Display" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} brandFont="playfair" />;
}
