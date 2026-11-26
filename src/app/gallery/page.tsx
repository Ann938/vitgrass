import type { Metadata } from "next";
import GalleryPicker from "@/components/GalleryPicker";

// черновик: выбор варианта галереи «Загляните на нашу ферму» (основная страница не меняется)
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Галерея — варианты" };

export default function Page() {
  return <GalleryPicker />;
}
