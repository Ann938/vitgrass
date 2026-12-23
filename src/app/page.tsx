import Landing from "@/components/Landing";
import { links } from "@/content";

// 23.11.2026: на главной логотип и палитра из гайдлайна BODAI (Алина — лицо бренда, заголовки как в макете)
// 28.11: витрина продуктов — вариант 5 (скролл-сцена), в составе — фото Алины; прежняя главная — /staraya-glavnaya
// 29.11: заголовки EB Garamond заглавными (caps), как логотип
// 29.11 SEO: разметка организации и сайта (JSON-LD) — бренд, логотип, телефон, соцсети в выдаче
const SITE = (process.env.SITE_URL || "https://bodai-vitgrass.ru").replace(/\/+$/, "");
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE}/#org`,
      name: "BODAI",
      alternateName: "Витграсс Алины Богини",
      url: `${SITE}/`,
      logo: `${SITE}/img/bodai/mark.png`,
      telephone: `+${links.phone.replace(/\D/g, "")}`,
      sameAs: [links.instagram],
      areaServed: "RU",
    },
    { "@type": "WebSite", "@id": `${SITE}/#site`, name: "BODAI — сок витграсс", url: `${SITE}/`, inLanguage: "ru", publisher: { "@id": `${SITE}/#org` } },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Landing brand="bodai" withStats gallery={3} productsV={5} flyReps caps />
    </>
  );
}
