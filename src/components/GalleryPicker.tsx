"use client";

// Страница выбора галереи (/gallery): весь сайт + плавающий переключатель вариантов внизу.
// Выбор хранится в адресе (#v=4), чтобы можно было переслать ссылку на конкретный вариант.
import { useEffect, useState } from "react";
import Landing from "./Landing";
import { GALLERY_VARIANTS, type GalleryV } from "./Gallery";
import p from "./picker.module.scss";

const N = GALLERY_VARIANTS.length;
const read = (): GalleryV => {
  const m = /v=(\d+)/.exec(window.location.hash);
  const v = m ? +m[1] : 1;
  return (v >= 1 && v <= N ? v : 1) as GalleryV;
};

export default function GalleryPicker() {
  const [v, setV] = useState<GalleryV>(1);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setV(read());
    setReady(true);
  }, []);
  // после первого показа — сразу к галерее
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => document.getElementById("gallery")?.scrollIntoView({ block: "start" }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  const pick = (n: number) => {
    const nv = (((n - 1 + N) % N) + 1) as GalleryV;
    setV(nv);
    history.replaceState(null, "", `#v=${nv}`);
    requestAnimationFrame(() => document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  return (
    <>
      <Landing brand="bodai" gallery={v} key={v} />
      <nav className={p.bar} aria-label="Варианты галереи">
        <button type="button" className={p.step} aria-label="Предыдущий вариант" onClick={() => pick(v - 1)}>
          ‹
        </button>
        <div className={p.list}>
          {GALLERY_VARIANTS.map((name, k) => (
            <button key={name} type="button" className={p.opt} data-on={v === k + 1 || undefined} onClick={() => pick(k + 1)}>
              <b>{k + 1}</b>
              <span>{name}</span>
            </button>
          ))}
        </div>
        <button type="button" className={p.step} aria-label="Следующий вариант" onClick={() => pick(v + 1)}>
          ›
        </button>
      </nav>
    </>
  );
}
