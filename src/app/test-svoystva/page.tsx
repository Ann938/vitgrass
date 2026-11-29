import type { Metadata } from "next";
import { PropsCompare } from "@/components/Landing";

// тест 29.11: два варианта текстов «Свойства сока» одна под другой — сравнить
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Свойства сока — сравнение текстов" };

export default function Page() {
  return <PropsCompare />;
}
