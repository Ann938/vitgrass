import Landing from "@/components/Landing";

// 23.11.2026: на главной логотип и палитра из гайдлайна BODAI (Алина — лицо бренда, заголовки как в макете)
// 28.11: витрина продуктов — вариант 5 (скролл-сцена), в составе — фото Алины; прежняя главная — /staraya-glavnaya
// 29.11: заголовки EB Garamond заглавными (caps), как логотип
export default function Home() {
  return <Landing brand="bodai" withStats gallery={3} productsV={5} flyReps caps />;
}
