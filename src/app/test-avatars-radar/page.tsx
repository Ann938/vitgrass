import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест 29.11: схема-«радар» от фермы в Бавлах вместо карты (см. также /test-avatars, -karta, -spravochnik)
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} withMap="radar" />;
}
