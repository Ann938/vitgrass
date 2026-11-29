import type { Metadata } from "next";
import { Suspense } from "react";
import { CityPageView } from "@/components/Landing";
import { cities, citySlug } from "@/content";

// 29.11: страница города — представители, польза сока, вопросы. Адрес: /gorod/kazan/
const byslug = (slug: string) => cities.items.find((c) => citySlug(c.name) === slug);

export function generateStaticParams() {
  return cities.items.map((c) => ({ city: citySlug(c.name) }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const c = byslug(city);
  if (!c) return {};
  const title = `Сок витграсс в ${c.loc} — где купить | BODAI`;
  const description = `Где купить сок ростков пшеницы (витграсс) в ${c.loc}: телефоны представителей${c.reps.some((r) => r.note || r.map) ? " и адреса магазинов" : ""}. Свежий замороженный сок с семейной фермы BODAI.`;
  const url = `/gorod/${city}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, type: "website", locale: "ru_RU", siteName: "BODAI", url, images: [{ url: "/og/sok-vitgrass.jpg", width: 1200, height: 630 }] },
  };
}

async function City({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  return <CityPageView slug={city} />;
}

// params читаем внутри Suspense — так требует Next с cacheComponents (страницы всё равно собираются заранее)
export default function Page({ params }: { params: Promise<{ city: string }> }) {
  return (
    <Suspense>
      <City params={params} />
    </Suspense>
  );
}
