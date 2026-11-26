"use client";

// Галерея фото и видео — три варианта на выбор (черновик 26.11, /test-gallery-1..3):
// 1 «Мозаика»  — плитки разного размера, видео играют беззвучно в зоне видимости, клик — полноэкранный просмотр;
// 2 «Лента»    — горизонтальная лента крупных кадров со стрелками и перетаскиванием, клик — полноэкранный просмотр;
// 3 «Истории»  — вертикальные карточки как сторис, клик — полноэкранный плеер с полосками и автоперелистыванием.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPE } from "react";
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
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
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
    <svg viewBox="0 0 24 24">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  </span>
);

const Arrow = ({ dir = 1 }: { dir?: 1 | -1 }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: dir < 0 ? "scaleX(-1)" : undefined }}>
    <path d="m9 5 7 7-7 7" />
  </svg>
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
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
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
              {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" />}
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
  const [prog, setProg] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    setProg(max > 0 ? t.scrollLeft / max : 0);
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
      <div className={g.progress} aria-hidden="true">
        <span style={{ transform: `scaleX(${0.12 + prog * 0.88})` }} />
      </div>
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
          <video ref={vid} key={i} src={src(it.vert || it.src)} playsInline muted onEnded={() => go(1)} />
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
          <b>{it.tag}</b>
          <button type="button" aria-label="Закрыть" onClick={() => setI(null)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <p className={g.svCap}>{it.caption}</p>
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
      <ul className={g.stories}>
        {items.map((it, k) => (
          <li key={k} className={g.story} data-reveal style={{ "--d": k % 5 } as CSSProperties}>
            <button type="button" onClick={() => setI(k)} aria-label={`Смотреть: ${it.caption}`}>
              {it.type === "video" ? <AutoVideo it={it} vert /> : <img src={src(it.src)} alt="" loading="lazy" />}
              <span className={g.storyTag}>{it.tag}</span>
              {it.type === "video" && <Play />}
              <span className={g.storyCap}>{it.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      <StoryViewer i={i} setI={setI} />
    </section>
  );
}

// ---------- 4 · витрина (coverflow) ----------
// крупный кадр по центру, соседи меньше и в тени; сам листается раз в 5 с, пауза при наведении
function Showcase() {
  const [c, setC] = useState(0);
  const [i, setI] = useState<number | null>(null);
  const [hold, setHold] = useState(false);
  const n = items.length;
  const go = (d: number) => setC((x) => (x + d + n) % n);
  useEffect(() => {
    if (hold || i !== null) return;
    const t = setTimeout(() => setC((x) => (x + 1) % n), 5000);
    return () => clearTimeout(t);
  }, [c, hold, i, n]);
  const x0 = useRef(0);
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title}>
        <div className={g.arrows}>
          <button type="button" className={g.btnIcon} aria-label="Назад" onClick={() => go(-1)}>
            <Arrow dir={-1} />
          </button>
          <button type="button" className={g.btnIcon} aria-label="Вперёд" onClick={() => go(1)}>
            <Arrow />
          </button>
        </div>
      </Head>
      <div
        className={g.cf}
        onMouseEnter={() => setHold(true)}
        onMouseLeave={() => setHold(false)}
        onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - x0.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        {items.map((it, k) => {
          let o = k - c;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          return (
            <button
              key={k}
              type="button"
              className={g.cfItem}
              data-far={Math.abs(o) > 2 || undefined}
              data-on={o === 0 || undefined}
              style={{ "--o": o, "--a": Math.abs(o) } as CSSProperties}
              aria-label={o === 0 ? `Открыть: ${it.caption}` : it.caption}
              tabIndex={o === 0 ? 0 : -1}
              onClick={() => (o === 0 ? setI(k) : go(o))}
            >
              {it.type === "video" && o === 0 ? <AutoVideo it={it} /> : <img src={src(it.poster || it.src)} alt="" loading="lazy" />}
              {it.type === "video" && <Play />}
            </button>
          );
        })}
      </div>
      <p className={g.cfCap} key={c}>
        <b>{items[c].tag}</b>
        {items[c].caption}
      </p>
      <div className={g.dots}>
        {items.map((_, k) => (
          <button key={k} type="button" aria-label={`Кадр ${k + 1}`} data-on={k === c || undefined} onClick={() => setC(k)} />
        ))}
      </div>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

// ---------- 5 · прогулка (горизонтальная прокрутка, привязанная к скроллу страницы) ----------
// секция закрепляется на экране, а кадры едут влево, пока листаешь вниз — как прогулка по ферме
function Walk() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState<number | null>(null);
  const [h, setH] = useState(0);
  useEffect(() => {
    const w = wrap.current,
      t = track.current;
    if (!w || !t) return;
    const size = () => setH(t.scrollWidth - window.innerWidth + window.innerHeight);
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = w.getBoundingClientRect();
      const max = t.scrollWidth - window.innerWidth;
      const k = Math.min(1, Math.max(0, -r.top / (w.offsetHeight - window.innerHeight || 1)));
      t.style.transform = `translate3d(${-k * max}px,0,0)`;
      w.style.setProperty("--k", String(k));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    size();
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", size);
    const ro = new ResizeObserver(size);
    ro.observe(t);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", size);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <section className={g.walk} id="gallery" ref={wrap} style={{ height: h ? `${h}px` : undefined }}>
      <div className={g.walkSticky}>
        <div className={g.walkTrack} ref={track}>
          <div className={g.walkIntro}>
            <h2 className={g.walkTitle}>{gallery.title}</h2>
            <p className={g.lead}>{gallery.lead}</p>
            <span className={g.walkHint}>
              Листайте вниз <Arrow />
            </span>
          </div>
          {items.map((it, k) => (
            <figure key={k} className={g.walkItem} data-row={k % 3} style={{ "--ar": `${it.w} / ${it.h}` } as CSSProperties}>
              <button type="button" onClick={() => setI(k)} aria-label={`Открыть: ${it.caption}`}>
                {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" />}
                {it.type === "video" && <Play />}
              </button>
              <figcaption>
                <b>{String(k + 1).padStart(2, "0")}</b> {it.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className={g.walkBar} aria-hidden="true">
          <span />
        </div>
      </div>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

// ---------- 6 · альбом (полароиды) ----------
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
                {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" />}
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

// ---------- 7 · раскрытие (панели-аккордеон) ----------
// узкие полосы с темой; наведённая (или выбранная) раскрывается; сами перелистываются раз в 4,5 с
function Panels() {
  const [a, setA] = useState(0);
  const [hold, setHold] = useState(false);
  const [i, setI] = useState<number | null>(null);
  useEffect(() => {
    if (hold || i !== null) return;
    const t = setTimeout(() => setA((x) => (x + 1) % items.length), 4500);
    return () => clearTimeout(t);
  }, [a, hold, i]);
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title} />
      <ul className={g.panels} onMouseLeave={() => setHold(false)}>
        {items.map((it, k) => (
          <li
            key={k}
            className={g.panel}
            data-on={k === a || undefined}
            onMouseEnter={() => {
              setHold(true);
              setA(k);
            }}
          >
            <button type="button" onClick={() => (k === a ? setI(k) : setA(k))} aria-label={k === a ? `Открыть: ${it.caption}` : it.tag}>
              {it.type === "video" && k === a ? <AutoVideo it={it} /> : <img src={src(it.poster || it.src)} alt="" loading="lazy" />}
              <span className={g.panelTag}>{it.tag}</span>
              <span className={g.panelCap}>
                <b>{String(k + 1).padStart(2, "0")}</b>
                {it.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

// ---------- 8 · бегущая лента ----------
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
                  {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" />}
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

// ---------- 9 · карусель ----------
// листается свайпом/колесом/стрелками; кадр по центру крупный, соседи меньше —
// размер меняется плавно прямо во время перелистывания (зависит от расстояния до центра)
function Carousel() {
  const track = useRef<HTMLUListElement>(null);
  const [i, setI] = useState<number | null>(null);
  const [c, setC] = useState(0);
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const mid = t.getBoundingClientRect().left + t.clientWidth / 2;
      let best = 0,
        bestD = Infinity;
      [...t.children].forEach((el, k) => {
        const r = (el as HTMLElement).getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        const s = Math.max(0, 1 - d / (r.width * 1.1));
        (el as HTMLElement).style.setProperty("--s", s.toFixed(3));
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      });
      setC(best);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    t.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      t.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  const to = (k: number) => {
    const t = track.current;
    const el = t?.children[Math.max(0, Math.min(items.length - 1, k))] as HTMLElement | undefined;
    if (!t || !el) return;
    t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  };
  return (
    <section className={g.section} id="gallery">
      <Head title={gallery.title}>
        <div className={g.arrows}>
          <button type="button" className={g.btnIcon} aria-label="Назад" disabled={c === 0} onClick={() => to(c - 1)}>
            <Arrow dir={-1} />
          </button>
          <button type="button" className={g.btnIcon} aria-label="Вперёд" disabled={c === items.length - 1} onClick={() => to(c + 1)}>
            <Arrow />
          </button>
        </div>
      </Head>
      <ul className={g.car} ref={track}>
        {items.map((it, k) => (
          <li key={k} className={g.carItem}>
            <button type="button" onClick={() => (k === c ? setI(k) : to(k))} aria-label={k === c ? `Открыть: ${it.caption}` : it.caption}>
              {it.type === "video" ? <AutoVideo it={it} /> : <img src={src(it.src)} alt="" loading="lazy" />}
              {it.type === "video" && <Play />}
            </button>
          </li>
        ))}
      </ul>
      <p className={g.cfCap} key={c}>
        <b>{items[c].tag}</b>
        {items[c].caption}
      </p>
      <div className={g.dots}>
        {items.map((_, k) => (
          <button key={k} type="button" aria-label={`Кадр ${k + 1}`} data-on={k === c || undefined} onClick={() => to(k)} />
        ))}
      </div>
      <Lightbox i={i} setI={setI} />
    </section>
  );
}

export const GALLERY_VARIANTS = ["Мозаика", "Лента", "Истории", "Витрина", "Прогулка", "Альбом", "Раскрытие", "Бегущая лента", "Карусель"];
export type GalleryV = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export default function Gallery({ v }: { v: GalleryV }) {
  const C = [Mosaic, Strip, Stories, Showcase, Walk, Album, Panels, Marquee, Carousel][v - 1];
  return <C />;
}
