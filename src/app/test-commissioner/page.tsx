import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 29.11: как главная, но текст и кнопки — Commissioner (шрифт брендбука BODAI) вместо Manrope
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Текст Commissioner — тест" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} flyReps caps textComm />;
}
