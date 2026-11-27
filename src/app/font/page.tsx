import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 27.11: вся главная шрифтом брендбука BODAI — Commissioner (основная страница не меняется)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Шрифт брендбука — тест" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} brandFont />;
}
