import type { Metadata } from "next";
import { ProductFlour } from "@/components/Landing";
import { flourPage } from "@/content";

// страница товара «Мука из фиолетовой пшеницы» (27.11): заголовок и описание — для поиска
export const metadata: Metadata = {
  title: flourPage.seo.title,
  description: flourPage.seo.description,
  alternates: { canonical: `/${flourPage.slug}/` },
  openGraph: { title: flourPage.seo.title, description: flourPage.seo.description, type: "website", locale: "ru_RU" },
};

export default function Page() {
  return <ProductFlour />;
}
