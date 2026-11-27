import type { Metadata } from "next";
import Landing from "@/components/Landing";

// черновик 27.11: вариант 3 витрины продуктов на главной (основная главная не меняется)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Витрина — вариант 3" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={3} />;
}
