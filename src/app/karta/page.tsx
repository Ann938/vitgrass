import type { Metadata } from "next";
import Landing from "@/components/Landing";

// черновик 27.11: карта представителей вместо списка городов на ДВ (главная не меняется)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Карта представителей — черновик" };

export default function Page() {
  return <Landing brand="bodai" withStats gallery={3} withMap />;
}
