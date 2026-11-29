import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 29.11: заголовки EB Garamond заглавными, как логотип BODAI (главная не меняется)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Заголовки заглавными — тест" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} flyReps caps />;
}
