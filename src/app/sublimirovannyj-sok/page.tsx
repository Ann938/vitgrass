import type { Metadata } from "next";
import { ProductCaps } from "@/components/Landing";
import { capsPage } from "@/content";

// страница товара «Сублимированный сок в капсулах» (27.11): заголовок и описание — для поиска
export const metadata: Metadata = {
  title: capsPage.seo.title,
  description: capsPage.seo.description,
  alternates: { canonical: `/${capsPage.slug}/` },
  openGraph: { title: capsPage.seo.title, description: capsPage.seo.description, type: "website", locale: "ru_RU", siteName: "BODAI", url: `/${capsPage.slug}/`, images: [{ url: "/og/sublimirovannyj-sok.jpg", width: 1200, height: 630 }] },
};

export default function Page() {
  return <ProductCaps />;
}
