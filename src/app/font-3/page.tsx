import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 28.11: заголовки — антиква Prata (как в логотипе BODAI), текст — Commissioner из брендбука
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Шрифт 3 — Prata" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} brandFont="prata" />;
}
