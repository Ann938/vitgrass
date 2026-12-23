"use client";

// Галерея фото и видео — три варианта на выбор (черновик 26.11, /test-gallery-1..3):
// 1 «Мозаика»  — плитки разного размера, видео играют беззвучно в зоне видимости, клик — полноэкранный просмотр;
// 2 «Лента»    — горизонтальная лента крупных кадров со стрелками и перетаскиванием, клик — полноэкранный просмотр;
// 3 «Истории»  — вертикальные карточки как сторис (без надписей на кадрах — её просьба 26.11), клик — полноэкранный плеер с полосками и автоперелистыванием.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE } from "react";
import { Ico } from "./icons";
import { gallery, type GalleryItem } from "@/content";
import { Caveat } from "next/font/google";
import g from "./gallery.module.scss";

// рукописный шрифт для подписей в «Альбоме»
const hand = Caveat({ subsets: ["latin", "cyrillic"], weight: ["500"] });

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const src = (p: string) => (p.startsWith("/") ? base + p : p);
const items = gallery.items;

// видео в плитке: играет только пока видно (экономит трафик и батарею)
function AutoVideo({ it, vert = false }: { it: GalleryItem; vert?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const placeholder = useRef<HTMLImageElement>(null);
  const [started, setStarted] = useState(!it.poster);
  // До появления галереи используем ленивую обложку: никаких загрузок видео
  // или eager-запросов постеров при первом открытии главной страницы.
  useEffect(() => {
    const img = placeholder.current;
    if (started || !img) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setStarted(true);
    }, { threshold: 0.35 });
    io.observe(img);
    return () => io.disconnect();
  }, [started]);
  useEffect(() => {
    const v = ref.current;
    if (!started || !v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [started]);
  if (!started && it.poster) return <img ref={placeholder} src={src(it.poster)} alt="" loading="lazy" decoding="async" />;
  return (
    <video
      ref={ref}
      src={src(vert && it.vert ? it.vert : it.src)}
      poster={it.poster ? src(it.poster) : undefined}
      muted
      loop
      playsInline
      preload="none"
    />
  );
}

const Play = () => (
  <span className={g.play} aria-hidden="true">
    <Ico n="play" />
  </span>
);

const Arrow = ({ dir = 1 }: { dir?: 1 | -1 }) => (
  <Ico n="chev-right" style={{ transform: dir < 0 ? "scaleX(-1)" : undefined }} />
);

function Head({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className={g.head} data-reveal>
      <div>
        <h2 className={g.h2}>{title}</h2>
        <p className={g.lead}>{gallery.lead}</p>
      </div>
      {children}
    </div>
  );
}

// ---------- полноэкранный просмотр (варианты 1 и 2) ----------
function useLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [on]);
}

function Lightbox({ i, setI }: { i: number | null; setI: (n: number | null) => void }) {
  useLock(i !== null);
  const go = useCallback((d: number) => setI(i === null ? null : (i + d + items.length) % items.length), [i, setI]);
  useEffect(() => {
    if (i === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [i, go, setI]);
  const x0 = useRef(0);
  if (i === null) return null;
  const it = items[i];
  return (
    <div
      className={g.lb}
      role="dialog"
      aria-modal="true"
      aria-label={it.caption}
      onClick={(e) => e.target === e.currentTarget && setI(null)}
      onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - x0.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className={g.lbTop}>
        <span>
          {i + 1} / {items.length}
        </span>
        <button type="button" className={g.lbClose} aria-label="Закрыть" onClick={() => setI(null)}>
          <Ico n="close" />
        </button>
      </div>
      <figure className={g.lbMedia} key={i}>
        {it.type === "video" ? (
          <video src={src(it.src)} poster={it.poster ? src(it.poster) : undefined} controls autoPlay playsInline />
        ) : (
          <img src={src(it.src)} alt={it.caption} />
        )}
        <figcaption>{it.caption}</figcaption>
      </figure>
      <button type="button" className={g.lbPrev} aria-label="Предыдущее" onClick={() => go(-1)}>
        <Arrow dir={-1} />
      </button>
      <button type="button" className={g.lbNext} aria-label="Следующее" onClick={() => go(1)}>
        <Arrow />
      </button>
    </div>
  );
}

// ---------- 1 · мозаика ----------
// раскладка плиток по порядку: big — 2×2, tall — 1×2, wide — 2×1, обычная — 1×1
// 4×5 на ДВ и 2×10 на МВ заполняются без дыр (4+2+1+1+2+2+2+1+4+1 = 20 клеток)
const MOSAIC = ["big", "tall", "", "", "wide", "wide", "tall", "", "big", ""];
function Mosaic() {
  const [i, setI] = useState<number | null>(null);
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title} />
      <ul className={g.mosaic}>
        {items.map((it, k) => (
          <li key={k} className={g.tile} data-size={MOSAIC[k] || undefined} data-reveal style={{ "--d": k % 4 } as CSSProperties}>
            <button type="button" onClick={() => setI(k)} aria-label={`Открыть: ${it.caption}`}>
              {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" decoding="async" />}
              {it.type === "video" && <Play />}
              <span className={g.cap}>{it.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

// ---------- 2 · лента ----------
function Strip() {
  const [i, setI] = useState<number | null>(null);
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    setEdge({ start: t.scrollLeft < 4, end: t.scrollLeft > max - 4 });
  };
  const step = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.7, behavior: "smooth" });
  // перетаскивание мышью на ДВ; короткий клик всё равно открывает кадр
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const down = (e: RPE) => {
    if (e.pointerType !== "mouse" || !track.current) return;
    drag.current = { on: true, x: e.clientX, left: track.current.scrollLeft, moved: false };
    track.current.dataset.drag = "";
  };
  const move = (e: RPE) => {
    const d = drag.current;
    if (!d.on || !track.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    track.current.scrollLeft = d.left - dx;
  };
  const up = () => {
    drag.current.on = false;
    if (track.current) delete track.current.dataset.drag;
  };
  useEffect(update, []);
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title}>
        <div className={g.arrows}>
          <button type="button" className={g.btnIcon} aria-label="Назад" disabled={edge.start} onClick={() => step(-1)}>
            <Arrow dir={-1} />
          </button>
          <button type="button" className={g.btnIcon} aria-label="Вперёд" disabled={edge.end} onClick={() => step(1)}>
            <Arrow />
          </button>
        </div>
      </Head>
      <ul className={g.strip} ref={track} onScroll={update} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
        {items.map((it, k) => (
          <li key={k} className={g.frame} style={{ "--ar": `${it.w} / ${it.h}` } as CSSProperties} data-reveal>
            <button
              type="button"
              onClick={() => !drag.current.moved && setI(k)}
              aria-label={`Открыть: ${it.caption}`}
              draggable={false}
            >
              {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" draggable={false} />}
              {it.type === "video" && <Play />}
            </button>
            <p>
              <b>{String(k + 1).padStart(2, "0")}</b> {it.caption}
            </p>
          </li>
        ))}
      </ul>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

// ---------- 3 · истории ----------
const PHOTO_MS = 5000;
function StoryViewer({ i, setI }: { i: number | null; setI: (n: number | null) => void }) {
  useLock(i !== null);
  const [p, setP] = useState(0); // прогресс текущей истории 0..1
  const [paused, setPaused] = useState(false);
  // звук: истории открывают нажатием, поэтому браузер разрешает играть со звуком; кнопка выключает
  const [sound, setSound] = useState(true);
  const vid = useRef<HTMLVideoElement>(null);
  const go = useCallback(
    (d: number) => {
      if (i === null) return;
      const n = i + d;
      setP(0);
      setI(n < 0 ? 0 : n >= items.length ? null : n);
    },
    [i, setI],
  );
  // фото — таймер, видео — по времени ролика
  useEffect(() => {
    if (i === null || paused) return;
    const it = items[i];
    if (it.type === "video") {
      const v = vid.current;
      if (!v) return;
      v.play().catch(() => {});
      const tick = () => setP(v.duration ? v.currentTime / v.duration : 0);
      v.addEventListener("timeupdate", tick);
      return () => {
        v.removeEventListener("timeupdate", tick);
        v.pause();
      };
    }
    let raf = 0;
    const start = performance.now() - p * PHOTO_MS;
    const loop = (t: number) => {
      const k = (t - start) / PHOTO_MS;
      if (k >= 1) return go(1);
      setP(k);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, go]);
  useEffect(() => {
    if (i === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [i, go, setI]);
  if (i === null) return null;
  const it = items[i];
  return (
    <div className={g.sv} role="dialog" aria-modal="true" aria-label={it.caption} onClick={(e) => e.target === e.currentTarget && setI(null)}>
      <div
        className={g.svCard}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        {it.type === "video" ? (
          <video ref={vid} key={i} src={src(it.vert || it.src)} poster={it.poster ? src(it.poster) : undefined} playsInline muted={!sound || !it.sound} onEnded={() => go(1)} />
        ) : (
          <img key={i} src={src(it.src)} alt={it.caption} />
        )}
        <div className={g.svBars}>
          {items.map((_, k) => (
            <span key={k}>
              <i style={{ transform: `scaleX(${k < i ? 1 : k === i ? p : 0})` }} />
            </span>
          ))}
        </div>
        <div className={g.svHead}>
          <span />
          {it.type === "video" && it.sound && (
            <button type="button" aria-label={sound ? "Выключить звук" : "Включить звук"} aria-pressed={sound} onClick={() => setSound(!sound)}>
              <Ico n={sound ? "volume-high" : "volume-slash"} />
            </button>
          )}
          <button type="button" aria-label="Закрыть" onClick={() => setI(null)}>
            <Ico n="close" />
          </button>
        </div>
        <button type="button" className={g.svPrev} aria-label="Предыдущая" onClick={() => go(-1)} />
        <button type="button" className={g.svNext} aria-label="Следующая" onClick={() => go(1)} />
      </div>
    </div>
  );
}

function Stories() {
  const [i, setI] = useState<number | null>(null);
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title} />
      {/* 30.11: меньше 5 роликов — колонок столько, сколько роликов, на всю ширину */}
      <ul className={g.stories} data-few={items.length < 5 ? "" : undefined} style={{ "--n": items.length } as CSSProperties}>
        {items.map((it, k) => (
          <li key={k} className={g.story} data-reveal style={{ "--d": k % 5 } as CSSProperties}>
            <button type="button" onClick={() => setI(k)} aria-label={`Смотреть: ${it.caption}`}>
              {it.type === "video" ? <AutoVideo it={it} vert /> : <img src={src(it.src)} alt="" loading="lazy" decoding="async" />}
              {it.type === "video" && <Play />}
            </button>
          </li>
        ))}
      </ul>
      <StoryViewer i={i} setI={setI} />
    </section>
  );
}

// ---------- 4 · альбом (полароиды) ----------
// фото в белых рамках с подписью «от руки», слегка повёрнуты; при наведении выпрямляются и приподнимаются
const TILT = [-3, 2, -1.5, 3, -2.5, 1.5, -2, 2.5, -1, 3];
function Album() {
  const [i, setI] = useState<number | null>(null);
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title} />
      <ul className={g.album}>
        {items.map((it, k) => (
          <li key={k} className={g.polaroid} style={{ "--r": `${TILT[k % TILT.length]}deg`, "--d": k % 5 } as CSSProperties} data-reveal>
            <button type="button" onClick={() => setI(k)} aria-label={`Открыть: ${it.caption}`}>
              <span className={g.polaroidImg}>
                {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" decoding="async" />}
                {it.type === "video" && <Play />}
              </span>
              <span className={`${g.hand} ${hand.className}`}>{it.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

// ---------- 5 · бегущая лента ----------
// две бесконечные ленты едут навстречу друг другу; наведение — пауза, клик — полноэкранный просмотр
function Marquee() {
  const [i, setI] = useState<number | null>(null);
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half).map((it, k) => [it, k] as const), items.slice(half).map((it, k) => [it, k + half] as const)];
  return (
    <section className={g.marqueeSec} id="gallery">
      <div className={g.marqueeHead} data-reveal>
        <h2 className={g.h2}>{gallery.title}</h2>
        <p className={g.lead}>{gallery.lead}</p>
      </div>
      {rows.map((row, r) => (
        <div key={r} className={g.marquee} data-rev={r === 1 || undefined}>
          <ul>
            {[...row, ...row].map(([it, k], j) => (
              <li key={j} className={g.mItem} style={{ "--ar": `${it.w} / ${it.h}` } as CSSProperties} aria-hidden={j >= row.length || undefined}>
                <button type="button" onClick={() => setI(k)} aria-label={`Открыть: ${it.caption}`} tabIndex={j >= row.length ? -1 : 0}>
                  {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" decoding="async" />}
                  {it.type === "video" && <Play />}
                  <span className={g.mCap}>{it.caption}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

export const GALLERY_VARIANTS = ["Мозаика", "Лента", "Истории", "Альбом", "Бегущая лента"];
export type GalleryV = 1 | 2 | 3 | 4 | 5;
export default function Gallery({ v }: { v: GalleryV }) {
  const C = [Mosaic, Strip, Stories, Album, Marquee][v - 1];
  return <C />;
}
