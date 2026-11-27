import type { Metadata } from "next";
import Landing from "@/components/Landing";

// черновик 27.11: блок «Витграсс в цифрах» перед городами (основная страница не меняется)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Витграсс в цифрах — пример" };

export default function Page() {
  return <Landing brand="bodai" withStats />;
}
