import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 29.11: аватарки представителей слетаются в строки городов (только для показа, на главной нет)
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} flyReps />;
}
