import type { Metadata } from "next";
import Landing from "@/components/Landing";

// 28.11: копия прежней главной (до витрины-5) — на всякий случай, для сравнения; в поиск не попадает
// (кнопка «наверх» здесь уже новая — она общая для всего сайта)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Прежняя главная" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} />;
}
