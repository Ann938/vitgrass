import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 29.11: вариант блока представителей (см. /test-avatars — основной вариант со слетающимися аватарками)
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} withMap="faces" flyReps />;
}
