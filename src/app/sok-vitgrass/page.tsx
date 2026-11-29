import type { Metadata } from "next";
import { ProductJuice } from "@/components/Landing";
import { juicePage } from "@/content";

// страница товара «Замороженный сок витграсс» (27.11): заголовок и описание — для поиска
export const metadata: Metadata = {
  title: juicePage.seo.title,
  description: juicePage.seo.description,
  alternates: { canonical: `/${juicePage.slug}/` },
  openGraph: { title: juicePage.seo.title, description: juicePage.seo.description, type: "website", locale: "ru_RU", siteName: "BODAI", url: `/${juicePage.slug}/`, images: [{ url: "/og/sok-vitgrass.jpg", width: 1200, height: 630 }] },
};

export default function Page() {
  return <ProductJuice />;
}
