import type { Metadata } from "next";
import Landing from "@/components/Landing";

// тест: вариант кнопок маркетплейсов №3 (см. ShopButtons в Landing.tsx)
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <Landing brand="bodai" buy={3} />;
}
