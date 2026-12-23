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
  const title = `Купить сок витграсс в ${c.loc} | BODAI`;
  const person = (r: (typeof c.reps)[number]) => !r.place && !/^(Магазин|Экомаркет|Офис|Фитнес|Аптека)/.test(r.name || "");
  const names = [...new Set(c.reps.filter(person).map((r) => r.name).filter(Boolean))];
  const contacts = names.length
    ? `${names.length === 1 ? "Представитель" : "Представители"}: ${names.slice(0, 2).join(", ")}${names.length > 2 ? " и другие" : ""}.`
    : c.reps.some((r) => person(r) && r.phone) ? "Телефон представителя." : "";
  const stores = c.reps.some((r) => r.note || r.map) ? " Адреса точек продаж." : "";
  const description = `Купить замороженный сок витграсс в ${c.loc}. ${contacts}${stores} Уточните стоимость, наличие и условия получения.`.replace(/ +/g, " ");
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
