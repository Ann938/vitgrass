import Landing from "@/components/Landing";

// 23.11.2026: на главной логотип и палитра из гайдлайна BODAI (Алина — лицо бренда, заголовки как в макете)
export default function Home() {
  return <Landing brand="bodai" withStats gallery={3} />;
}
