"use client";

import { Fragment, createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  advantages,
  cities,
  compound,
  citySlug,
  cityJuiceLead,
  contacts,
  faq,
  capsPage,
  flourPage,
  hero,
  juicePage,
  links,
  nav,
  products,
  showcase,
  reviews,
  slides,
  stats,
  story,
  type City,
  type Rep,
  DEV_HREF,
} from "@/content";
import Gallery, { type GalleryV } from "./Gallery";
import { Ico, icoUri, type IconName } from "./icons";
import s from "./landing.module.scss";
import { callIcon, closeWhiteIcon, routeIcon, vkIcon } from "./repIcons";
import { MAP_LAND, MAP_NEAR, MAP_PTS } from "./mapData";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const src = (p: string) => (p.startsWith("/") ? base + p : p);
// на страницах товаров якоря шапки (#products, #faq…) ведут на главную
const OnHome = createContext(true);
// тест 29.11 (/test-avatars): аватарки представителей слетаются в строки городов
const FlyReps = createContext(false);
// 29.11: меню страниц товаров — свои разделы (якоря на этой же странице); внизу мобильного меню — консультация.
// На главной контекста нет — меню как было.
type PageMenu = { slug: string; links: { label: string; id: string }[] };
const PageNav = createContext<PageMenu | null>(null);
// адрес сайта для разметки (как в layout)
const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || "https://vitgrassalina.ru";
const homeHref = (h: string, home: boolean) => (home || !h.startsWith("#") ? h : `${base}/${h === "#top" ? "" : h}`);
const d = (i: number) => ({ "--d": i }) as CSSProperties;
const ext = (href: string) => /^https?:/.test(href);

// ссылка: внешние — в новой вкладке
function A({ href, className, children, ...rest }: { href: string; className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <a href={href} className={className} {...(ext(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}

// «**жирный** текст» и «- пункт» из content.ts
function Rich({ lines }: { lines: string[] }) {
  const out: ReactNode[] = [];
  let list: string[] = [];
  // **жирный** и [ссылка](url)
  const link = (t: string, k: number) =>
    t.split(/\[(.+?)\]\((.+?)\)/g).map((p, i, arr) =>
      i % 3 === 1 ? (
        <A key={`${k}-${i}`} href={arr[i + 1]} className={s.accLink}>
          {p}
        </A>
      ) : i % 3 === 2 ? null : (
        p
      ),
    );
  const bold = (t: string) => t.split(/\*\*(.+?)\*\*/g).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : link(p, i)));
  const flush = () => {
    if (list.length) out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{bold(l)}</li>)}</ul>);
    list = [];
  };
  for (const l of lines) {
    if (l.startsWith("- ")) list.push(l.slice(2));
    else {
      flush();
      // «**Внимание!** …» — отдельной плашкой, чтобы не терялось в тексте
      out.push(<p key={out.length} data-note={l.startsWith("**Внимание!**") || undefined}>{bold(l)}</p>);
    }
  }
  flush();
  return <>{out}</>;
}

// ---------- иконки ----------
// 29.11: все значки — Iconsax Linear (src/components/icons.tsx), единая линия 1.5
const Chevron = ({ dir = "right" }: { dir?: "right" | "left" | "down" | "up" }) => <Ico n="chev-right" className={s.chev} data-dir={dir} />;
const Star = () => <Ico n="star" />;
const Search = () => <Ico n="search" />;
const Close = () => <Ico n="close" />;

// вариант бренда: "" — как в макете, "bodai" — логотип и палитра из гайдлайна BODAI (/bodai)
const Brand = createContext<"" | "bodai">("");

function Logo({ className, foot }: { className?: string; foot?: boolean }) {
  const brand = useContext(Brand);
  const home = useContext(OnHome);
  if (brand === "bodai")
    return (
      <a href={homeHref("#top", home)} className={className} aria-label="BODAI — на главную">
        <img src={src(foot ? "/img/bodai/name-desc.png" : "/img/bodai/name.png")} alt="BODAI" width={foot ? 170 : 150} height={foot ? 56 : 38} />
      </a>
    );
  return (
    <a href="#top" className={className} aria-label="Alina Boginia — на главную">
      <img src={src("/img/logo.png")} alt="Alina Boginia" width={90} height={80} />
    </a>
  );
}

// ---------- шапка ----------
function Header() {
  const [open, setOpen] = useState(false);
  const [prods, setProds] = useState(false);
  const home = useContext(OnHome);
  const page = useContext(PageNav);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    // 30.11: при открытом меню кнопку «наверх» не показываем (МВ, все страницы)
    if (open) document.documentElement.dataset.menu = "";
    else delete document.documentElement.dataset.menu;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  const close = () => setOpen(false);
  // раздел есть на этой странице товара — ведём к нему здесь, иначе на главную
  const href = (h: string) => (page?.links.some((l) => `#${l.id}` === h) ? h : homeHref(h, home));
  const cls = (n: (typeof nav)[number]) => [s.navLink, n.mobile ? s.navMob : n.desktop ? s.navDesk : "", page ? s.navHideM : ""].join(" ").trim();
  return (
    <header className={s.header} data-open={open || undefined}>
      <div className={s.headerRow}>
        <Logo className={s.logo} />
        <nav className={s.nav} aria-label="Разделы">
          {nav.map((n, k) => (
            <A key={k} href={href(n.href)} className={cls(n)} onClick={close}>
              {n.href === links.phone && <img src={callIcon} alt="" width={24} height={24} />}
              {n.label}
            </A>
          ))}
          {page && (
            <div className={s.mMenu}>
              <a href={`${base}/`} className={s.mBack} onClick={close}>
                <Ico n="chev-left" />
                На главную
              </a>
              <button type="button" className={s.mProdBtn} aria-expanded={prods} onClick={() => setProds(!prods)}>
                Продукция
                <Chevron dir={prods ? "up" : "down"} />
              </button>
              {prods && (
                <ul className={s.mProds}>
                  {products.items
                    .filter((p) => "page" in p && p.page)
                    .map((p) => {
                      const slug = (p as { page: string }).page;
                      const cur = slug === page.slug;
                      return (
                        <li key={slug}>
                          <a href={`${base}/${slug}/`} aria-current={cur ? "page" : undefined} onClick={close}>
                            <img src={src(p.img)} alt="" />
                            <span>{p.name}</span>
                          </a>
                        </li>
                      );
                    })}
                </ul>
              )}
              {page.links.map((l) => (
                <a key={l.id} href={`#${l.id}`} className={s.navLink} onClick={close}>
                  {l.label}
                </a>
              ))}

            </div>
          )}
          {/* 29.11: внизу мобильного меню на всех страницах — только «Бесплатная консультация» (звонок Алине) */}
          <div className={s.mCta}>
            <a href={links.phone} className={s.btnOutlineGreen} data-label="Бесплатная консультация">
              Бесплатная консультация
            </a>
          </div>
        </nav>
        <button type="button" className={s.burger} aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

// ---------- 01 · первый экран: слайды с видео ----------
// Слайд держится SLIDE мс (или до конца ролика), активная точка показывает прогресс.
const SLIDE = 7000;
function Hero() {
  const [i, setI] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), []);
  // версию ролика выбираем в JS: Safari не понимает media у <source> для видео
  const [mobile, setMobile] = useState<boolean | null>(null);
  useEffect(() => setMobile(window.matchMedia("(max-width: 1023px)").matches), []);

  useEffect(() => {
    videos.current.forEach((v, k) => k !== i && v?.pause());
    const v = videos.current[i];
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const vid = videos.current[i];
      const p = vid && vid.duration ? vid.currentTime / vid.duration : (t - start) / SLIDE;
      if (bar.current) bar.current.style.clipPath = `inset(0 ${(1 - Math.min(1, p)) * 100}% 0 0 round 999px)`;
      if (p >= 1) go(i + 1);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, go, mobile]);

  // свайп по первому экрану на телефоне
  const sx = useRef<number | null>(null);
  return (
    <section
      className={s.hero}
      id="top"
      onTouchStart={(e) => (sx.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (sx.current === null) return;
        const dx = e.changedTouches[0].clientX - sx.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        sx.current = null;
      }}
    >
      <div className={s.heroMedia} aria-hidden="true">
        {slides.map((sl, k) => (
          <div key={k} className={s.heroSlide} data-on={k === i || undefined}>
            {mobile !== null ? (
              <video
                ref={(el) => {
                  videos.current[k] = el;
                }}
                src={src(mobile ? sl.videoMobile : sl.video)}
                poster={src(mobile ? sl.posterMobile : sl.poster)}
                muted
                playsInline
                disablePictureInPicture
                preload={k === i ? "auto" : "metadata"}
              />
            ) : (
              <img src={src(sl.poster)} alt="" fetchPriority={k === 0 ? "high" : "low"} />
            )}
          </div>
        ))}
      </div>
      <div className={s.heroContent}>
        <div className={s.heroInfo}>
          <div className={s.heroTexts}>
            {slides.map((sl, k) => (
              <div key={k} className={s.heroText} data-on={k === i || undefined} aria-hidden={k !== i}>
                {(() => {
                  const T = k === 0 ? "h1" : "p";
                  return (
                    <T className={s.h1}>
                      <span className={s.onlyD}>{sl.title}</span>
                      {/* мобильный вариант того же заголовка — скрыт от поиска и экранных читалок, чтобы h1 не дублировался */}
                      <span className={s.onlyM} aria-hidden="true" data-nosnippet="">{sl.titleMobile}</span>
                    </T>
                  );
                })()}
                <p className={s.heroLead}>
                  {sl.lead.split("|").map((part, j) => (
                    <span key={j}>
                      {j > 0 && (
                        <>
                          <br className={s.onlyD} />{" "}
                        </>
                      )}
                      {part}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
          <div className={s.heroBtns}>
            <A href={slides[i].cta.href} className={s.btnSecondary} data-label={slides[i].cta.label}>
              {slides[i].cta.label}
            </A>
            <A href={`${base}/${slides[i].page}/`} className={s.btnOutline}>
              {hero.more}
            </A>
          </div>
        </div>
        <div className={s.carousel}>
          <p className={s.counter} aria-live="polite">
            <b>{i + 1}</b> <span>/ {slides.length}</span>
          </p>
          <div className={s.bullets} role="tablist" aria-label="Слайды">
            {slides.map((_, k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={k === i}
                aria-label={`Слайд ${k + 1}`}
                className={s.bullet}
                data-on={k === i || undefined}
                onClick={() => go(k)}
              >
                {k === i && <span ref={bar} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- 02 · продукты ----------
// кадрирование фото продукции из макета (поле crop в content.ts необязательное)
type Crop = { crop?: { w: number; h: number; l: number; t: number } };
const cropStyle = (c: Crop["crop"]) => (c ? { width: `${c.w}%`, height: `${c.h}%`, left: `${c.l}%`, top: `${c.t}%` } : undefined);

// Кнопки маркетплейсов (26.11): первая площадка — зелёная заливка, вторая — зелёный контур.
// (пробовали фирменные цвета WB/Ozon, значки, плашки «Купить на», раскрытие и ссылку «или на Ozon» — не подошло)
type Shop = { mp: string; label: string; href: string };
function ShopButtons({ shops }: { shops: Shop[] }) {
  return (
    <div className={s.mpBtns}>
      {shops.map((m, k) => (
        <A
          key={m.mp}
          href={m.href}
          className={k === 0 ? s.btnPrimary : s.btnOutlineGreen}
          data-label={m.label}
          aria-label={`Купить на ${m.label}`}
        >
          {m.label}
        </A>
      ))}
    </div>
  );
}

// ---------- витрина продуктов — варианты (черновик 27.11): ?pv=1 карточки с описанием, 2 — зигзаг, 3 — переключатель ----------
type ShowP = { name: string; img: string; tags: string[]; page?: string; shops?: Shop[]; href: string; cta: string; text: string; points: string[]; long?: string; more?: string[][] };
function showItems(): ShowP[] {
  return showcase.items
    .map((x) => {
      const p = products.items.find((y) => y.name.startsWith(x.key)) as unknown as Omit<ShowP, "text" | "points"> | undefined;
      return p ? { ...p, text: x.text, points: x.points, long: x.long, more: x.more } : null;
    })
    .filter(Boolean) as ShowP[];
}
const cityCount = () => cities.items.length;
function ShowActions({ p, noMore }: { p: ShowP; noMore?: boolean }) {
  return (
    <div className={s.svActs}>
      {p.shops ? (
        <ShopButtons shops={p.shops} />
      ) : (
        <A href={p.href} className={s.btnPrimary}>
          {p.cta}
        </A>
      )}
      {p.page && !noMore && (
        <a href={`${base}/${p.page}/`} className={s.svMore}>
          Подробнее о продукте
          <Ico n="arrow-right" />
        </a>
      )}
    </div>
  );
}
function PartnerBanner() {
  const b = showcase.partner;
  const pp = products.items.find((y) => y.name.startsWith("Хотите")) as unknown as { img: string; href: string };
  return (
    <div className={s.svPartner} data-reveal>
      <img src={src(pp.img)} alt="Представители Витграсс" loading="lazy" />
      <div>
        <span className={s.svTag}>{b.tag}</span>
        <h3>{b.title}</h3>
        <p>{b.text.replace("{n}", String(cityCount()))}</p>
        <ul>
          {b.points.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <A href={pp.href} className={s.btnPrimary} data-label={b.cta}>
          {b.cta}
        </A>
      </div>
    </div>
  );
}
// плитка партнёров для бенто (вариант 4)
function PartnerTile() {
  const b = showcase.partner;
  const pp = products.items.find((y) => y.name.startsWith("Хотите")) as unknown as { img: string; href: string };
  return (
    <div className={s.bentoPartner}>
      <img src={src(pp.img)} alt="Представители Витграсс" loading="lazy" />
      <div>
        <span className={s.svTag}>{b.tag}</span>
        <h3>{b.title}</h3>
        <p>{b.text.replace("{n}", String(cityCount()))}</p>
        <A href={pp.href} className={s.btnPrimary} data-label={b.cta}>
          {b.cta}
        </A>
      </div>
    </div>
  );
}

function ProductDetailsLink({ href, name }: { href?: string; name: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const link = ref.current;
    if (!link) return;

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= 0.95);
    }, { threshold: 0.95 });
    observer.observe(link);
    return () => observer.disconnect();
  }, [href]);

  if (!href) return null;

  return (
    <div className={s.goFactLink}>
      <a ref={ref} href={href} className={s.goText} data-in-view={inView || undefined} aria-label={`${name}: о товаре`}>
        О товаре
        <Ico n="arrow-right" />
      </a>
    </div>
  );
}

// вариант 5: скролл-сцена — слева закреплённое фото меняется, справа описания продуктов (на МВ — обычный список)
function ScrollShow({ items }: { items: ShowP[] }) {
  const [act, setAct] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  // «О товаре» — в строке с цифрами справа (выбран 28.11); название и фото тоже ведут на страницу товара
  const cur = items[act];
  const about = (p: ShowP) => (p.page ? `${base}/${p.page}/` : undefined);
  useEffect(() => {
    const els = Array.from(list.current?.children ?? []) as HTMLElement[];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAct(els.indexOf(e.target as HTMLElement))), { rootMargin: "-45% 0px -45% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className={s.scr}>
      <div className={s.scrPin}>
        <div className={s.scrFrame}>
          {items.map((p, k) => (
            <img key={p.name} src={src(p.img)} alt={k === act ? p.name : ""} data-on={k === act || undefined} />
          ))}
          {about(cur) && <a href={about(cur)} className={s.scrFrameLink} aria-label={`${cur.name}: о товаре`} />}
          <span className={s.scrCount}>
            {String(act + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
        </div>
      </div>
      <ol ref={list} className={s.scrList}>
        {items.map((p, k) => (
          <li key={p.name} data-on={k === act || undefined}>
            <div className={s.scrMobWrap}>
              {about(p) ? (
                <a href={about(p)} tabIndex={-1} aria-hidden="true">
                  <img className={s.scrMobImg} src={src(p.img)} alt={p.name} loading="lazy" />
                </a>
              ) : (
                <img className={s.scrMobImg} src={src(p.img)} alt={p.name} loading="lazy" />
              )}
            </div>
            <h3 className={s.scrHead}>{about(p) ? <a href={about(p)} className={s.scrTitleLink}>{p.name}</a> : p.name}</h3>
            <p className={s.svText}>
              {/* \n в тексте — перенос только на ДВ */}
              {(p.long ?? p.text).split("\n").map((x, i) => (
                <Fragment key={i}>
                  {i > 0 && <>{" "}<br className={s.brDesk} /></>}
                  {x}
                </Fragment>
              ))}
            </p>
            {!!p.more?.length && (
              <dl className={s.scrFacts}>
                {p.more.map(([h, x]) => (
                  <div key={h + x}>
                    <dt>{h}</dt>
                    <dd>{x}</dd>
                  </div>
                ))}
                <ProductDetailsLink href={about(p)} name={p.name} />
              </dl>
            )}
            <div className={s.scrActs}>
              {p.shops ? (
                p.shops.map((m, i) => (
                  <A key={m.mp} href={m.href} className={i === 0 ? s.btnPrimary : s.btnOutlineGreen} data-label={i === 0 ? undefined : m.label} aria-label={`Купить на ${m.label}`}>
                    {m.label}
                  </A>
                ))
              ) : (
                <A href={p.href} className={s.btnPrimary}>
                  {p.cta}
                </A>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProductsAlt({ v }: { v: number }) {
  const items = showItems();
  return (
    <section className={s.products} id="products" data-pv={v}>
      <div className={s.productsHead} data-reveal>
        <h2 className={s.h2}>{products.title}</h2>
        <p>{products.lead}</p>
      </div>

      {v === 1 && (
        <ul className={s.svCards}>
          {items.map((p, k) => {
            const href = p.page ? `${base}/${p.page}/` : undefined;
            return (
              <li key={p.name} data-reveal style={d(k % 4)}>
                <h3>{href ? <a href={href}>{p.name}</a> : p.name}</h3>
                <div className={s.svCardImg}>
                  <img src={src(p.img)} alt={p.name} loading="lazy" />
                  {href && (
                    <a href={href} className={s.svArrow} aria-label={`Подробнее: ${p.name}`}>
                      <Ico n="arrow-up-right" />
                    </a>
                  )}
                </div>
                <p className={s.svText}>{p.text}</p>
                <div className={s.svActs}>
                  {p.shops ? (
                    <ShopButtons shops={p.shops} />
                  ) : (
                    <A href={p.href} className={s.btnPrimary}>
                      {p.cta}
                    </A>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {v === 2 && (
        <ul className={s.svZig}>
          {items.map((p, k) => (
            <li key={p.name} data-reveal data-small={!p.page || undefined}>
              <a href={p.page ? `${base}/${p.page}/` : p.href} className={s.svZigImg}>
                <img src={src(p.img)} alt={p.name} loading="lazy" />
                <span>{String(k + 1).padStart(2, "0")}</span>
              </a>
              <div>
                <p className={s.tags}>
                  {p.tags.map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </p>
                <h3>{p.name}</h3>
                <p className={s.svText}>{p.text}</p>
                <ul className={s.svPoints}>
                  {p.points.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <ShowActions p={p} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {v === 4 && (
        <ul className={s.bento}>
          {items.map((p, k) => (
            <li key={p.name} className={s.bentoTile} data-k={k} data-reveal style={d(k)}>
              <a href={p.page ? `${base}/${p.page}/` : p.href} className={s.bentoLink} aria-label={p.name}>
                <img src={src(p.img)} alt={p.name} loading="lazy" />
              </a>
              <div className={s.bentoText}>
                <p className={s.tags}>
                  {p.tags.map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                </p>
                <h3>{p.name}</h3>
                {k < 3 && <p className={s.svText}>{p.text}</p>}
                <ShowActions p={p} />
              </div>
            </li>
          ))}
          <li className={s.bentoTile} data-k="p" data-reveal style={d(4)}>
            <PartnerTile />
          </li>
        </ul>
      )}

      {v === 5 && <ScrollShow items={items} />}

      {v !== 4 && <PartnerBanner />}
    </section>
  );
}

function Products({ v = 0 }: { v?: number }) {
  // черновик: варианты витрины — отдельные страницы /vitrina-1..3 (проп productsV у Landing)
  const [pv, setPv] = useState(v);
  useEffect(() => {
    const q = Number(new URLSearchParams(window.location.search).get("pv")) || 0;
    if (q) setPv(q);
  }, []);
  if (pv === 1 || pv === 2 || pv === 4 || pv === 5) return <ProductsAlt v={pv} />;
  return (
    <section className={s.products} id="products">
      <div className={s.productsHead} data-reveal>
        <h2 className={s.h2}>{products.title}</h2>
        <p>{products.lead}</p>
      </div>
      <ul className={s.productGrid}>
        {products.items.map((p, k) => (
          <li key={p.name} className={s.product} data-accent={p.accent || undefined} data-reveal style={d(k % 3)}>
            <div className={s.productImg}>
              <img
                src={src(p.img)}
                alt={p.name.replace(/ /g, " ")}
                loading="lazy"
                data-crop={(p as Crop).crop ? "" : undefined}
                style={cropStyle((p as Crop).crop)}
              />
            </div>
            <div className={s.productText}>
              <p className={s.tags}>
                {p.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
              <h3 className={s.productName}>{"page" in p && p.page ? <a href={`${base}/${p.page}/`}>{p.name}</a> : p.name}</h3>
              {"page" in p && p.page && (
                <a href={`${base}/${p.page}/`} className={s.productMore}>
                  Подробнее о продукте
                </a>
              )}
            </div>
            {"shops" in p && p.shops ? (
              <ShopButtons shops={p.shops} />
            ) : (
              <A href={p.href} className={s.btnPrimary}>
                {p.cta}
              </A>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

// «Почему выбирают нас» — Iconsax Linear (29.11, вместо png): зерно, заморозка, сертификаты, контроль,
// доставка, гарантия, наблюдение, представитель, любовь
const ADV_ICONS: IconName[] = ["wheat", "snow", "medal", "clipboard-tick", "truck", "shield-tick", "calendar-tick", "people", "lovely"];

// ---------- 03 · свойства ----------
// иконки свойств (на МВ — в зелёном круге у заголовка карточки)
// энергия, кожа/волосы, женское здоровье, сон, иммунитет, обмен веществ
const PROP_ICONS: IconName[] = ["flash", "magic", "woman", "moon", "shield-tick", "activity"];
const PropIcon = ({ k }: { k: number }) => (
  <span className={s.propIcon} aria-hidden="true">
    <Ico n={PROP_ICONS[k]} />
  </span>
);
const Leaf = () => <Ico n="leaf" />;

// alt — проба 27.11 (вариант 5): вместо сердца фото Алины с бокалом сока
function Compound({ alt }: { alt?: boolean }) {
  const Card = ({ c, k, n }: { c: { title: string; text: string }; k: number; n: number }) => (
    <li className={s.propCard} data-reveal style={d(k)}>
      <PropIcon k={n} />
      <div className={s.propText}>
        <h3>{c.title}</h3>
        <p>{c.text}</p>
      </div>
    </li>
  );
  const ins = compound.inside;
  const tx = compound;
  return (
    <section className={s.compound}>
      <h2 className={s.h2} data-reveal>
        {compound.title}
      </h2>
      {/* на МВ сердце убрано 26.11 (на ДВ останется, позже заменим картинку) */}
      <div className={s.compoundRow}>
        <ul className={s.propCol}>
          {tx.left.map((c, k) => (
            <Card key={c.title} c={c} k={k} n={k} />
          ))}
        </ul>
        {alt ? (
          <figure className={s.heartAlt} data-reveal>
            {/* фото только на ДВ, без подписи (на МВ блок скрыт) */}
            {/* 30.11: новое фото от Ани (D:\обучение\алина\представители\свойства сока.webp), 1000×1500 для чётких экранов; было alina-field 638×900 */}
            <img src={src("/img/alina-juice.webp")} alt="Сок витграсс: размороженная порция в чашке с водой" loading="lazy" />
          </figure>
        ) : (
          <div className={s.heart} data-reveal>
            <img src={src("/img/heart.webp")} alt="Сердце из ростков пшеницы и стакан сока" loading="lazy" />
          </div>
        )}
        <ul className={s.propCol}>
          {tx.right.map((c, k) => (
            <Card key={c.title} c={c} k={k} n={k + 3} />
          ))}
        </ul>
      </div>
      <ul className={s.facts} data-reveal>
        {compound.facts.map((f) => (
          <li key={f.title}>
            <b>{f.title}</b>
            <span>{f.text}</span>
          </li>
        ))}
      </ul>

      {/* МВ: состав бейджами */}
      <div className={s.inside} data-reveal>
        <p className={s.insideTitle}>{ins.title}</p>
        <div className={s.insideRow}>
          <b>Витамины</b>
          <ul className={s.vits}>
            {ins.vitamins.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </div>
        <div className={s.insideRow}>
          <b>Минералы</b>
          <ul className={s.elems}>
            {ins.minerals.map(([sym, name]) => (
              <li key={sym}>
                <strong>{sym}</strong>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.insidePair}>
          <div>
            <p className={s.bigNum}>{ins.amino.num}</p>
            <b>{ins.amino.label}</b>
            <span>{ins.amino.text}</span>
          </div>
          <div>
            <span className={s.leaf}>
              <Leaf />
            </span>
            <b>{ins.plant.title}</b>
            <span>{ins.plant.text}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- 04 · отзывы ----------
function Reviews() {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);
  const step = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const w = card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : el.clientWidth;
    el.scrollBy({ left: dir * w, behavior: "smooth" });
  };
  return (
    <section className={s.reviews} id="reviews">
      <img className={s.reviewsBg} src={src("/img/reviews-bg.webp")} alt="" aria-hidden="true" loading="lazy" />
      <div className={s.reviewsHead}>
        <h2 className={s.h2} data-reveal>
          {reviews.title}
        </h2>
        <div className={s.arrows}>
          <button type="button" className={s.btnIcon} aria-label="Предыдущий отзыв" disabled={edge.start} onClick={() => step(-1)}>
            <Chevron dir="left" />
          </button>
          <button type="button" className={s.btnIcon} aria-label="Следующий отзыв" disabled={edge.end} onClick={() => step(1)}>
            <Chevron />
          </button>
        </div>
      </div>
      <ul className={s.reviewTrack} ref={track} onScroll={update}>
        {reviews.items.map((r, k) => (
          <li key={r.name} className={s.review} data-reveal style={d(k)}>
            <div className={s.reviewHead}>
              <img src={src(r.img)} alt={r.name} loading="lazy" />
              <div>
                <p className={s.stars} aria-label="Оценка 5 из 5">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <Star key={n} />
                  ))}
                </p>
                <p className={s.reviewName}>{r.name}</p>
                <p className={s.reviewCity}>{r.city}</p>
              </div>
            </div>
            <div className={s.reviewText}>
              {r.text.map((t, n) => (
                <p key={n}>{t}</p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- 05 · преимущества ----------
function Advantages() {
  return (
    <section className={s.advantages}>
      <div className={s.advHead} data-reveal>
        <h2 className={s.h2}>{advantages.title}</h2>
        <p>{advantages.lead}</p>
      </div>
      <ul className={s.advGrid}>
        {advantages.items.map((lines, k) => (
          <li key={lines[0]} className={s.adv} data-reveal style={d(k % 3)}>
            <span className={s.advIcon}>
              <Ico n={ADV_ICONS[k]} />
            </span>
            <p>
              {lines.map((l, n) => (
                <span key={n}>{l}</span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- карта представителей (черновик 27.11, /karta) ----------
// Как у master-ban: тёмно-зелёная карта, точки городов пульсируют, от фермы в Бавлах к каждому городу
// прорисовываются пунктиры; справа список городов. Наведение на город подсвечивает точку и линию,
// клик открывает то же окно представителей. На МВ карта сверху, список — тот же, что в блоке «Выберите город».
const HOME = "Бавлы";
// подписи в приближении — только у крупных городов, чтобы не налезали друг на друга
const BIG = ["Казань", "Набережные Челны", "Альметьевск", "Уфа", "Самара", "Ульяновск", "Чебоксары", "Оренбург", "Бугульма"];
// виды карты: вся сеть и приближение к Поволжью, где большинство городов
type VB = [number, number, number, number];
const VB_ALL: VB = [110, 320, 790, 380];
const VB_NEAR: VB = [290, 470, 260, 160];
const zoomTo = (x: number, y: number, w: number): VB => [x - w / 2, y - (w * 380) / 790 / 2, w, (w * 380) / 790];
const FACE_PX = 16; // радиус лица на экране
function useFaceLayout(svg: { current: SVGSVGElement | null }, vb: VB, on: boolean) {
  const [res, setRes] = useState<{ pos: Record<string, [number, number]>; r: number }>({ pos: {}, r: 13 });
  useEffect(() => {
    if (!on) return;
    const place = () => {
      const el = svg.current;
      if (!el) return;
      const W = el.clientWidth, H = el.clientHeight;
      const sc = Math.min(W / vb[2], H / vb[3]); // px на единицу карты
      const unit = sc * (vb[2] / VB_ALL[2]); // px на единицу внутри cmapScale
      const names = shownCities.filter((c) => MAP_PTS[c.name] && c.reps.some((r) => r.photo)).map((c) => c.name);
      const p = names.map((n) => [(MAP_PTS[n][0] - vb[0]) * sc, (MAP_PTS[n][1] - vb[1]) * sc]);
      const o = names.map(() => [0, 0]);
      const D = FACE_PX * 2 + 6;
      for (let it = 0; it < 400; it++) {
        for (let i = 0; i < p.length; i++)
          for (let j = i + 1; j < p.length; j++) {
            let dx = p[j][0] + o[j][0] - p[i][0] - o[i][0];
            let dy = p[j][1] + o[j][1] - p[i][1] - o[i][1];
            let dd = Math.hypot(dx, dy);
            if (dd >= D) continue;
            if (dd < 0.01) { dx = Math.cos(i + j); dy = Math.sin(i + j); dd = 1; }
            const push = ((D - dd) / 2) * 0.5;
            o[i][0] -= (dx / dd) * push; o[i][1] -= (dy / dd) * push;
            o[j][0] += (dx / dd) * push; o[j][1] += (dy / dd) * push;
          }
        // пружина обратно к своей точке
        o.forEach((v) => { v[0] *= 0.993; v[1] *= 0.993; });
      }
      const pos: Record<string, [number, number]> = {};
      names.forEach((n, i) => (pos[n] = [o[i][0] / unit, o[i][1] / unit]));
      setRes({ pos, r: FACE_PX / unit });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [svg, vb, on]);
  return res;
}

function CityMap({ faces = false }: { faces?: boolean }) {
  const [open, setOpen] = useState<City | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [q, setQ] = useState("");
  // с лицами начинаем с Поволжья — там почти все города, на всей России лица слипаются
  const [vb, setVb] = useState<VB>(faces ? VB_NEAR : VB_ALL);
  const cur = useRef<VB>(faces ? VB_NEAR : VB_ALL);
  const secRef = useRef<HTMLElement>(null);
  useFlyReps(secRef, faces, false);
  const svg = useRef<SVGSVGElement>(null);
  const close = useCallback(() => setOpen(null), []);
  const [ref, seen] = useSeen<HTMLDivElement>(0.25);
  const off = useFaceLayout(svg, vb, faces);
  const all = shownCities.filter((c) => MAP_PTS[c.name]);
  const query = q.trim().toLowerCase();
  const list = query ? all.filter((c) => c.name.toLowerCase().includes(query)) : all;
  const [hx, hy] = MAP_PTS[HOME];
  // плавный «наезд» камеры: viewBox меняется кадрами без перерисовки React
  useEffect(() => {
    const from = cur.current;
    const t0 = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const step = (t: number) => {
      const k = reduce ? 1 : Math.min(1, (t - t0) / 700);
      const e = 1 - Math.pow(1 - k, 3);
      const v = from.map((f, i) => f + (vb[i] - f) * e) as VB;
      cur.current = v;
      svg.current?.setAttribute("viewBox", v.join(" "));
      svg.current?.style.setProperty("--k", String(v[2] / VB_ALL[2]));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [vb]);
  const focus = (name: string) => {
    const [x, y] = MAP_PTS[name];
    setHot(name);
    setVb(name === "Санкт-Петербург" || name === "Москва" || name === "Новосибирск" ? zoomTo(x, y, 360) : zoomTo(x, y, 200));
  };
  const zoomed = vb !== VB_ALL;
  return (
    <section ref={secRef} className={s.cmap} id="cities" data-faces={faces || undefined}>
      <div ref={ref} className={s.cmapBox} data-seen={seen || undefined}>
        <div className={s.cmapHead}>
          <p className={s.cmapKicker}>Сок витграсс по всей России</p>
          <b className={s.cmapNum}>
            <CountUp to={all.length} run={seen} />
          </b>
          <p className={s.cmapLead}>городов, где сок привезёт представитель — от Санкт-Петербурга до Новосибирска.</p>
          <div className={s.cmapZoom}>
            <button type="button" data-on={vb === VB_ALL || undefined} onClick={() => setVb(VB_ALL)}>
              Вся Россия
            </button>
            <button type="button" data-on={vb === VB_NEAR || undefined} onClick={() => setVb(VB_NEAR)}>
              Поволжье
            </button>
          </div>
        </div>
        <svg ref={svg} className={s.cmapSvg} viewBox={VB_ALL.join(" ")} aria-hidden="true" data-zoomed={zoomed || undefined}>
          <defs>
            <clipPath id="faceClip" clipPathUnits="objectBoundingBox">
              <circle cx="0.5" cy="0.5" r="0.5" />
            </clipPath>
          </defs>
          <path d={MAP_NEAR} className={s.cmapNear} />
          <path d={MAP_LAND} className={s.cmapLand} />
          {all.map((c, k) => {
            const [x, y] = MAP_PTS[c.name];
            if (c.name === HOME) return null;
            return <line key={c.name} x1={hx} y1={hy} x2={x} y2={y} className={s.cmapLine} data-hot={hot === c.name || undefined} style={{ "--d": k } as CSSProperties} pathLength={1} />;
          })}
          {all.map((c, k) => {
            const [x, y] = MAP_PTS[c.name];
            const home = c.name === HOME;
            const dim = !!query && !list.includes(c);
            const face = faces ? c.reps.find((r) => r.photo) : undefined;
            const o = off.pos[c.name] || [0, 0];
            const R = off.r;
            if (face)
              return (
                <g key={c.name} className={s.cmapPt} data-fly-row="" data-hot={hot === c.name || undefined} data-dim={dim || undefined} style={{ "--d": k } as CSSProperties} transform={`translate(${x} ${y})`} onClick={() => setOpen(c)} onMouseEnter={() => setHot(c.name)} onMouseLeave={() => setHot(null)}>
                  <g className={s.cmapScale}>
                    <circle r={2.4} className={s.cmapDot} />
                    <g className={s.cmapFace} data-face="" style={{ transform: `translate(${o[0]}px, ${o[1]}px)` }}>
                      {(o[0] || o[1]) && <line x1={0} y1={0} x2={-o[0]} y2={-o[1]} className={s.cmapLeg} />}
                      <circle r={R + 1.6} className={s.cmapFaceRing} />
                      <image data-ava="" href={src(face.photo!)} x={-R} y={-R} width={R * 2} height={R * 2} clipPath="url(#faceClip)" preserveAspectRatio="xMidYMid slice" />
                      {c.reps.length > 1 && (
                        <g transform={`translate(${R * 0.78} ${R * 0.78})`} className={s.cmapBadge}>
                          <circle r={R * 0.5} />
                          <text dy="0.35em">{c.reps.length}</text>
                        </g>
                      )}
                      {hot === c.name && (
                        <text y={-R - 6} className={s.cmapLabel}>
                          {c.name}
                        </text>
                      )}
                    </g>
                  </g>
                </g>
              );
            return (
              <g key={c.name} className={s.cmapPt} data-hot={hot === c.name || undefined} data-home={home || undefined} data-dim={dim || undefined} style={{ "--d": k } as CSSProperties} transform={`translate(${x} ${y})`} onClick={() => setOpen(c)} onMouseEnter={() => setHot(c.name)} onMouseLeave={() => setHot(null)}>
                <g className={s.cmapScale}>
                  <circle r={home ? 14 : 9} className={s.cmapRing} />
                  <circle r={home ? 6 : 3.6} className={s.cmapDot} />
                  <circle r={12} className={s.cmapHit} />
                  {(home || hot === c.name || (zoomed && !dim && BIG.includes(c.name))) && (
                    <text y={home ? 30 : -12} className={s.cmapLabel} data-home={home || undefined}>
                      {home ? "Ферма BODAI · Бавлы" : c.name}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </svg>
        <div className={s.cmapSide}>
          <label className={s.cmapSearch}>
            <Ico n="search" />
            <input
              type="search"
              placeholder="Найти город"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && list[0] && focus(list[0].name)}
              aria-label="Найти город"
            />
          </label>
          <ul className={s.cmapList}>
            {list.map((c) => (
              <li key={c.name}>
                <button type="button" data-hot={hot === c.name || undefined} onMouseEnter={() => focus(c.name)} onFocus={() => focus(c.name)} onClick={() => setOpen(c)}>
                  <i />
                  {c.name}
                </button>
              </li>
            ))}
            {!list.length && <li className={s.cmapEmpty}>Города нет в списке — позвоните Алине, она подскажет</li>}
          </ul>
        </div>
      </div>
      {open && <RepDialog city={open} onClose={close} />}
    </section>
  );
}

// ---------- блок «в цифрах» (черновик 27.11, только на /stats) ----------
// Числа считаются от нуля, когда блок попадает в экран (один раз); при reduced-motion — сразу итог.
const fmtNum = (n: number) => n.toLocaleString("ru-RU").replace(/ /g, " ");
const pl = (n: number, one: string, few: string, many: string) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);
function CountUp({ to, run, suffix = "" }: { to: number; run: boolean; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const dur = 1800;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return (
    <>
      {fmtNum(v)}
      {suffix}
    </>
  );
}
function Stats() {
  const box = useRef<HTMLElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRun(true), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cityN = cities.items.length;
  const repN = new Set(cities.items.flatMap((c) => c.reps.map((r) => r.phone || r.ig || r.name))).size;
  const items: [number, string, string][] = [
    [3000, "+", "довольных клиентов"],
    [20000, "", "порций сока в месяц"],
    [cityN, "", pl(cityN, "город", "города", "городов")],
    [repN, "", pl(repN, "представитель", "представителя", "представителей")],
  ];
  return (
    <section ref={box} className={s.stats}>
      <div className={s.statsBox}>
        <div className={s.statsHead} data-reveal>
          <h2>{stats.title}</h2>
          <p>{stats.lead}</p>
        </div>
        <ul className={s.statsGrid}>
          {items.map(([n, suf, label], k) => (
            <li key={label} data-reveal style={d(k)}>
              <b>
                <CountUp to={n} run={run} suffix={suf} />
              </b>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- 06 · города ----------
// ДВ: все 24 города в три колонки. МВ: поиск + 5 городов, кнопка раскрывает все.
// Поиск — по всему списку без учёта регистра; подсказка в поле меняется каждые 3 с и замирает при фокусе.
const DEFAULT_COUNT = 5;
const plural = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "Найден" : "Найдено") + ` ${n} ` + (n % 10 === 1 && n % 100 !== 11 ? "город" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "города" : "городов");

// 29.11: ДВ — города по алфавиту сверху вниз в три колонки. Колонок всегда три: когда городов меньше
// (поиск), убывает нижняя строка — первые колонки на один город длиннее остальных.
function colPos(i: number, n: number): CSSProperties {
  const rows = Math.ceil(n / 3);
  const full = n - (rows - 1) * 3; // сколько колонок длиной rows (остальные — rows - 1)
  let col = 0, start = 0;
  for (; col < 3; col++) {
    const len = col < full ? rows : rows - 1;
    if (i < start + len) break;
    start += len;
  }
  return { gridColumn: col + 1, gridRow: i - start + 1 };
}
function CityItem({ city, onOpen, pos }: { city: City; onOpen: (c: City) => void; pos?: CSSProperties }) {
  return (
    <li data-fly-row="" style={pos}>
      <button type="button" className={s.item} onClick={() => onOpen(city)}>
        <span>{city.name}</span>
        <CityAvas city={city} />
        {!city.reps.length && (
          <i className={s.pending} title="Контакты уточняются" aria-label="контакты уточняются">
            !
          </i>
        )}
        <Chevron />
      </button>
    </li>
  );
}

// тест: до трёх фото представителей стопкой в строке города, остальные — «+N»
// заглушки для тех, у кого нет фото (29.11): силуэт человека / витрина магазина — svg-картинкой,
// чтобы тоже могли «слететь» в строку вместе с фото
// те же значки Iconsax, что в попапе: зелёный контур на светлом круге
const AVA_PERSON = icoUri("user", "#003e15", "#e7ede6");
const AVA_PLACE = icoUri("shop", "#003e15", "#e7ede6");
function CityAvas({ city }: { city: City }) {
  const on = useContext(FlyReps);
  if (!on || !city.reps.length) return null;
  // все контакты считаем (и магазины); сначала с фото, без фото — заглушкой; больше трёх — серый кружок «+N»
  const reps = [...city.reps].sort((x, y) => Number(!x.photo) - Number(!y.photo));
  const shown = reps.length > 3 ? reps.slice(0, 2) : reps;
  const more = reps.length - shown.length;
  return (
    <i className={s.cityAvas} aria-hidden="true">
      {shown.map((r, k) => (
        <img key={k} src={r.photo ? src(r.photo) : isPlace(r) ? AVA_PLACE : AVA_PERSON} alt="" data-ava="" />
      ))}
      {more > 0 && <b>+{more}</b>}
    </i>
  );
}

// Сцена «слетаются»: когда список городов показывается, между заголовком и сеткой «распускается»
// облако аватарок (по одной на каждое фото в видимых строках), чуть парит — и каждая по дуге садится
// в свою строку. Строки проявляются волной, пока летят аватарки. reduce-motion — всё сразу на местах.
function useFlyReps(sec: { current: HTMLElement | null }, on: boolean, hideRows = true) {
  useEffect(() => {
    const root = sec.current;
    if (!on || !root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let killed = false;
    let tl: { kill: () => void } | null = null;
    const layer = document.createElement("div");
    layer.className = s.flyLayer;
    // видимые строки/точки (у SVG нет offsetParent — проверяем по прямоугольникам)
    const visRows = () => Array.from(root.querySelectorAll<HTMLElement>("[data-fly-row]")).filter((r) => r.getClientRects().length > 0 && getComputedStyle(r).visibility !== "hidden" && !r.closest("[hidden]") && (r instanceof SVGElement || r.offsetParent));
    const parts = "[data-fly-row], [data-fly-row] [data-ava], [data-fly-row] b";
    const show = () => root.querySelectorAll<HTMLElement>(parts).forEach((e) => (e.style.opacity = ""));
    // прячем заранее: строки и фото в них
    visRows().forEach((r) => {
      if (hideRows) r.style.opacity = "0";
      r.querySelectorAll<HTMLElement>("[data-ava], b").forEach((a) => (a.style.opacity = "0"));
    });
    const run = async () => {
      const { gsap } = await import("gsap");
      if (killed) return;
      root.appendChild(layer);
      const rows = visRows();
      const R = root.getBoundingClientRect();
      // облако — над будущим списком (строки пока пустые), в пределах экрана
      const rects = rows.map((r) => r.getBoundingClientRect());
      const top = Math.max(0, Math.min(...rects.map((r) => r.top)));
      const bottom = Math.min(Math.max(...rects.map((r) => r.bottom)), innerHeight);
      const big = 56 * (parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1);
      const cx = R.width / 2;
      const cy = (top + bottom) / 2 - R.top;
      const rx = Math.min(R.width * 0.44, 600);
      const ry = Math.max(80, (bottom - top) * 0.36);
      const avas = rows.flatMap((row) => Array.from(row.querySelectorAll<HTMLElement>("[data-ava]")).map((img) => ({ row, img })));
      const flies = avas.map(({ row, img }, k) => {
        const c = document.createElement("img");
        c.src = img instanceof HTMLImageElement ? img.currentSrc || img.src : img.getAttribute("href") || "";
        c.alt = "";
        layer.appendChild(c);
        // золотой угол — ровное облако без комков
        const a = k * 2.39996;
        const rr = Math.sqrt((k + 0.5) / avas.length);
        const t = img.getBoundingClientRect();
        const w = c.offsetWidth || big;
        return {
          c, img, row, w,
          from: { x: cx + Math.cos(a) * rr * rx - w / 2, y: cy + Math.sin(a) * rr * ry - w / 2 },
          to: { x: t.left - R.left + t.width / 2 - w / 2, y: t.top - R.top + t.height / 2 - w / 2, s: t.width / w },
        };
      });
      const q = gsap.timeline({ onComplete: () => { layer.remove(); show(); } });
      tl = q;
      // 1. облако: аватарки «распускаются» из центра
      flies.forEach((f, k) => {
        gsap.set(f.c, { x: cx - f.w / 2, y: cy - f.w / 2, scale: 0, opacity: 0 });
        q.to(f.c, { x: f.from.x, y: f.from.y, scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.6)" }, k * 0.012);
        // лёгкое парение, пока все собираются
        q.to(f.c, { y: `+=${(k % 2 ? 1 : -1) * 6}`, duration: 0.4, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.7 + k * 0.012);
      });
      const fly0 = 0.9 + flies.length * 0.012;
      // 2. строки проявляются волной
      if (hideRows) rows.forEach((r, k) => q.to(r, { opacity: 1, duration: 0.5, ease: "power1.out" }, fly0 - 0.4 + k * 0.03));
      // 3. перелёт по дуге: x плавно, y с разгоном — траектория изгибается; садятся сверху вниз
      flies
        .slice()
        .sort((a, b) => a.to.y - b.to.y || a.to.x - b.to.x)
        .forEach((f, n) => {
          const at = fly0 + n * 0.02;
          q.to(f.c, { x: f.to.x, duration: 0.8, ease: "power2.inOut" }, at);
          q.to(f.c, { y: f.to.y, scale: f.to.s, duration: 0.8, ease: "power3.in" }, at);
          q.call(() => {
            f.img.style.opacity = "";
            f.c.remove();
            f.row.querySelectorAll<HTMLElement>("b").forEach((b) => (b.style.opacity = ""));
            const btn = f.row.querySelector("button"); // у лиц на карте свой сдвиг в transform — их не трогаем
            if (btn) gsap.fromTo(btn, { scale: 0.97 }, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.5)", clearProps: "transform" });
          }, undefined, at + 0.8);
        });
    };
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        run();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    const first = visRows()[0];
    if (first) io.observe(first);
    return () => {
      killed = true;
      io.disconnect();
      tl?.kill();
      layer.remove();
      show();
    };
  }, [sec, on, hideRows]);
}

// ---------- тест 29.11 (/test-avatars-spravochnik): справочник представителей без попапа ----------
// ДВ: слева поиск и города (фото стопкой, число), справа — карточки выбранного города сразу с кнопками.
// МВ: тот же список, карточки раскрываются под городом. Поиск — по городу, имени и названию магазина.
// Аватарки при первом показе слетаются в строки, как в /test-avatars.
const repCount = (n: number) => `${n} ${pl(n, "контакт", "контакта", "контактов")}`;
function RepCardsInline({ city }: { city: City }) {
  return (
    <div className={s.dirCards}>
      {city.reps.map((r, k) => {
        const place = isPlace(r);
        return (
          <div key={`${city.name}-${k}`} className={s.repCard} data-place={place || undefined} data-photo={r.photo ? "" : undefined} style={d(k)}>
            <div className={s.repWho}>
              {r.photo ? <img className={s.repPhoto} src={src(r.photo)} alt="" loading="lazy" /> : place ? <PlaceIcon /> : <PersonIcon />}
              {place ? <PlaceWho r={r} btn={!!r.map && !r.phone} /> : <RepWho r={r} btn={!!r.map && !r.phone} />}
            </div>
            {(r.phone || r.vk || r.map) && (
              <div className={s.repChips}>
                {r.phone && (
                  <a href={tel(r.phone)} className={s.repChip}>
                    <img src={callIcon} alt="" width={24} height={24} />
                    <span className={s.chipTxt}>Позвонить</span>
                  </a>
                )}
                {r.map && !r.phone && (
                  <A href={mapHref(r.map)} className={s.repChip}>
                    <img src={routeIcon} alt="" width={24} height={24} />
                    <span className={s.chipTxt}>Маршрут</span>
                  </A>
                )}
                {r.vk && (
                  <A href={r.vk} className={s.repChip} aria-label="ВКонтакте">
                    <img src={vkIcon} alt="" width={24} height={24} />
                    <span className={s.chipTxt}>ВКонтакте</span>
                  </A>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
function RepDirectory() {
  const secRef = useRef<HTMLElement>(null);
  useFlyReps(secRef, true);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string>("Казань");
  const query = q.trim().toLowerCase();
  const match = (c: City) =>
    !query || c.name.toLowerCase().includes(query) || c.reps.some((r) => `${r.name || ""} ${r.place || ""}`.toLowerCase().includes(query));
  const list = shownCities.filter(match);
  const cur = list.find((c) => c.name === sel) || list[0];
  return (
    <section ref={secRef} className={`${s.cities} ${s.dir}`} id="cities">
      <div className={s.citiesHead} data-reveal>
        <h2 className={s.h2}>{cities.title}</h2>
        <p>{cities.lead}</p>
      </div>
      <div className={s.dirBox}>
        <div className={s.dirSide}>
          <label className={s.dirSearch}>
            <Ico n="search" />
            <input type="search" placeholder="Город, имя или магазин" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Найти город, представителя или магазин" />
          </label>
          <ul className={s.dirList}>
            {list.map((c) => {
              const on = cur?.name === c.name;
              return (
                <li key={c.name} data-fly-row="" data-on={on || undefined}>
                  <button type="button" className={s.dirItem} aria-expanded={on} onClick={() => setSel(c.name)}>
                    <span>
                      {c.name}
                      <small>{repCount(c.reps.length)}</small>
                    </span>
                    <CityAvas city={c} />
                    <Chevron />
                  </button>
                  {/* МВ: карточки под городом */}
                  {on && (
                    <div className={s.dirInline}>
                      <RepCardsInline city={c} />
                    </div>
                  )}
                </li>
              );
            })}
            {!list.length && <li className={s.dirEmpty}>Ничего не нашли — позвоните Алине, она подскажет: {links.phoneText}</li>}
          </ul>
        </div>
        {/* ДВ: карточки выбранного города справа */}
        {cur && (
          <div className={s.dirMain} key={cur.name}>
            <div className={s.dirMainHead}>
              <h3>{cur.name}</h3>
              <p>{cur.reps.length > 1 ? "Выберите, с кем связаться для заказа" : "Свяжитесь с представителем для заказа"}</p>
            </div>
            <RepCardsInline city={cur} />
          </div>
        )}
      </div>
    </section>
  );
}

// ---------- тест 29.11 (/test-avatars-radar): «радар» от фермы вместо географической карты ----------
// В центре — ферма BODAI в Бавлах. Каждый город стоит в своём настоящем направлении от фермы, а расстояние
// сжато логарифмом: соседние Октябрьский и Туймазы не слипаются, а Москва, Питер и Новосибирск влезают в экран.
// Кольца — 50 / 150 / 500 / 1500 км. При показе лица «разлетаются» с фермы по городам, ближние первыми.
const GEO: Record<string, [number, number]> = {
  Азнакаево: [54.86, 53.07], Алексеевск: [55.3, 50.1], Альметьевск: [54.9, 52.3], Бавлы: [54.4, 53.25],
  Балаково: [52.03, 47.8], Белебей: [54.1, 54.12], Бугульма: [54.54, 52.79], Димитровград: [54.23, 49.58],
  Елабуга: [55.76, 52.05], Заинск: [55.3, 52.01], Казань: [55.79, 49.12], Кукмор: [56.19, 50.89],
  Лениногорск: [54.6, 52.44], Москва: [55.75, 37.62], "Набережные Челны": [55.74, 52.4], Нижнекамск: [55.64, 51.82],
  Новосибирск: [55.03, 82.92], Нурлат: [54.43, 50.8], Октябрьский: [54.48, 53.47], Оренбург: [51.77, 55.1],
  Самара: [53.2, 50.15], "Санкт-Петербург": [59.94, 30.31], Сарманово: [55.25, 52.58], Танайка: [55.68, 51.93],
  Туймазы: [54.6, 53.71], Ульяновск: [54.32, 48.4], Уруссу: [54.6, 53.47], Уфа: [54.74, 55.97], Чебоксары: [56.13, 47.25],
};
const R_FARM = "Бавлы";
const RINGS = [50, 150, 500, 1500];
const radN = (km: number) => Math.log1p(km / 40) / Math.log1p(2600 / 40);
function geoFrom(name: string) {
  const [la0, lo0] = GEO[R_FARM];
  const [la, lo] = GEO[name];
  const rad = Math.PI / 180;
  const x = (lo - lo0) * Math.cos(((la + la0) / 2) * rad);
  const y = la - la0;
  return { km: Math.hypot(x, y) * 111.2, a: Math.atan2(y, x) };
}
type RPt = { c: City; x: number; y: number; km: number; lx: number; ly: number };
function layoutRadar(w: number, h: number, face: number, labels: boolean) {
  const cx = w / 2, cy = h / 2;
  const RX = w / 2 - face, RY = h / 2 - face * 0.9;
  const pts: RPt[] = shownCities
    .filter((c) => GEO[c.name] && c.name !== R_FARM)
    .map((c) => {
      const { km, a } = geoFrom(c.name);
      const r = radN(km);
      const x = cx + Math.cos(a) * r * RX, y = cy - Math.sin(a) * r * RY;
      return { c, x, y, km, lx: x, ly: y };
    });
  // раздвигаем прямоугольники «лицо + подпись», ферма в центре — неподвижное препятствие
  const box = (p: RPt) => ({ w: labels ? Math.max(face, p.c.name.length * 7.2 + 10) : face + 6, h: labels ? face + 22 : face + 6 });
  // ферма: фото 72 + плашка «Ферма BODAI» под ним (до cy + ~85 px)
  const farm = labels ? { x: cx, y: cy + 22, w: 160, h: 136 } : { x: cx, y: cy, w: face * 1.9, h: face * 1.9 };
  for (let it = 0; it < 300; it++) {
    for (let i = 0; i < pts.length; i++) {
      const A = box(pts[i]);
      for (let j = i + 1; j < pts.length; j++) {
        const B = box(pts[j]);
        const dx = pts[j].x - pts[i].x, dy = pts[j].y + (labels ? 11 : 0) - pts[i].y - (labels ? 11 : 0);
        const ox = (A.w + B.w) / 2 + 4 - Math.abs(dx), oy = (A.h + B.h) / 2 + 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) { const m = (ox / 2) * Math.sign(dx || 1) * 0.6; pts[i].x -= m; pts[j].x += m; }
        else { const m = (oy / 2) * Math.sign(dy || 1) * 0.6; pts[i].y -= m; pts[j].y += m; }
      }
      const p = pts[i];
      const dx = p.x - farm.x, dy = p.y + (labels ? 11 : 0) - farm.y;
      const ox = (A.w + farm.w) / 2 + 6 - Math.abs(dx), oy = (A.h + farm.h) / 2 + 4 - Math.abs(dy);
      if (ox > 0 && oy > 0) { if (ox < oy) p.x += ox * Math.sign(dx || 1) * 0.6; else p.y += oy * Math.sign(dy || 1) * 0.6; }
    }
    pts.forEach((p) => {
      p.x += (p.lx - p.x) * 0.01; p.y += (p.ly - p.y) * 0.01;
      const b = box(p);
      p.x = Math.min(w - b.w / 2 - 4, Math.max(b.w / 2 + 4, p.x));
      p.y = Math.min(h - b.h + face / 2 - 4, Math.max(face / 2 + 4, p.y));
    });
  }
  return { cx, cy, RX, RY, pts };
}
function CityRadar() {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [go, setGo] = useState(false);
  const [open, setOpen] = useState<City | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setGo(true), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => (ro.disconnect(), io.disconnect());
  }, []);
  const mob = size.w > 0 && size.w < 700;
  const face = mob ? 30 : 46;
  const L = useMemo(() => (size.w ? layoutRadar(size.w, size.h, face, !mob) : null), [size, face, mob]);
  const query = q.trim().toLowerCase();
  const hit = (c: City) => !query || c.name.toLowerCase().includes(query) || c.reps.some((r) => `${r.name || ""} ${r.place || ""}`.toLowerCase().includes(query));
  const found = shownCities.filter(hit);
  const home = shownCities.find((c) => c.name === R_FARM)!;
  const homePhoto = home.reps.find((r) => r.photo)?.photo;
  const order = L ? [...L.pts].sort((a, b) => a.km - b.km).map((p) => p.c.name) : [];
  return (
    <section className={s.radar} id="cities">
      <div className={s.radarHead} data-reveal>
        <div>
          <h2 className={s.h2}>{cities.title}</h2>
          <p>Свежий сок едет с нашей фермы в Бавлах — представители ждут в {shownCities.length} городах</p>
        </div>
        <label className={s.dirSearch}>
          <Ico n="search" />
          <input
            type="search"
            placeholder="Город, имя или магазин"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && found[0] && setOpen(found[0])}
            aria-label="Найти город, представителя или магазин"
          />
          {query && <small>{found.length ? plural(found.length) : "Не нашли — позвоните Алине"}</small>}
        </label>
      </div>
      <div ref={box} className={s.radarBox} data-go={go || undefined} data-q={query ? "" : undefined}>
        {L && (
          <svg className={s.radarSvg} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
            {RINGS.map((km, k) => {
              const r = radN(km);
              return (
                <g key={km} className={s.radarRing} style={d(k)}>
                  <ellipse cx={L.cx} cy={L.cy} rx={r * L.RX} ry={r * L.RY} />
                  {km > 50 && (
                    <text x={L.cx + r * L.RX * Math.cos(-0.5)} y={L.cy + r * L.RY * Math.sin(-0.5)}>
                      {km} км
                    </text>
                  )}
                </g>
              );
            })}
            {L.pts.map((p) => (
              <line key={p.c.name} x1={L.cx} y1={L.cy} x2={p.x} y2={p.y} pathLength={1} className={s.radarLine} data-hot={hot === p.c.name || undefined} data-dim={(query && !hit(p.c)) || undefined} style={d(order.indexOf(p.c.name))} />
            ))}
          </svg>
        )}
        {L && (
          <button type="button" className={s.radarFarm} style={{ left: L.cx, top: L.cy }} onClick={() => setOpen(home)} aria-label="Бавлы — ферма BODAI">
            {homePhoto ? <img src={src(homePhoto)} alt="" /> : <img src={src("/img/bodai/mark.png")} alt="" />}
            <span>
              Ферма BODAI <em>Бавлы</em>
            </span>
          </button>
        )}
        {L &&
          L.pts.map((p) => {
            const ph = p.c.reps.find((r) => r.photo)?.photo;
            return (
              <button
                key={p.c.name}
                type="button"
                className={s.radarPt}
                style={{ left: L.cx, top: L.cy, "--x": `${p.x - L.cx}px`, "--y": `${p.y - L.cy}px`, "--d": order.indexOf(p.c.name), "--f": `${face}px` } as CSSProperties}
                data-hot={hot === p.c.name || undefined}
                data-dim={(query && !hit(p.c)) || undefined}
                onMouseEnter={() => setHot(p.c.name)}
                onMouseLeave={() => setHot(null)}
                onFocus={() => setHot(p.c.name)}
                onBlur={() => setHot(null)}
                onClick={() => setOpen(p.c)}
                aria-label={`${p.c.name}: ${repCount(p.c.reps.length)}`}
              >
                {ph ? <img src={src(ph)} alt="" loading="lazy" /> : <i>{p.c.name[0]}</i>}
                {p.c.reps.length > 1 && <b>{p.c.reps.length}</b>}
                <span>{p.c.name}</span>
              </button>
            );
          })}
      </div>
      {/* МВ: под схемой — привычный список, лица на схеме без подписей */}
      <FlyReps.Provider value={true}>
        <ul className={s.radarList}>
          {found.map((c) => (
            <CityItem key={c.name} city={c} onOpen={setOpen} />
          ))}
        </ul>
      </FlyReps.Provider>
      {open && <RepDialog city={open} onClose={close} />}
    </section>
  );
}

// ---------- попап «Представители в …» (макет 544:667) ----------
// Связь — только звонок (Instagram убран 23.11, MAX убран 24.11; иконка maxIcon и useCopied остались в коде). Под именем — телефон.
// Один представитель — «Заказать в …», несколько — «Представители в …»; карточки одинаковые,
// мессенджеры в ряд (ДВ — две колонки, у одного — одна). На МВ — нижняя панель.
// Ссылки на чат MAX по номеру телефона нет — кнопка MAX копирует номер, его вставляют в поиск MAX.
const tel = (p: string) => `tel:+${p}`;
const fmt = (p: string) => `+${p[0]} ${p.slice(1, 4)} ${p.slice(4, 7)}-${p.slice(7, 9)}-${p.slice(9)}`;
const repTitle = (r: Rep) => r.name || "Представитель";
const repSub = (r: Rep) => r.note || (r.phone ? fmt(r.phone) : r.map ? "" : "Принимает заказы");
// Instagram не показываем совсем (ни кнопкой, ни @ником). Представители только с Instagram скрыты
// (данные в content.ts сохранены — вернуть, когда будут телефоны).
const hasContact = (r: Rep) => !!(r.phone || r.vk || r.note || r.map);
// города без контактов остаются в списке со знаком «!» — в окне предлагаем написать Алине
const shownCities = cities.items.map((c) => ({ ...c, reps: c.reps.filter(hasContact) }));
const initials = (r: Rep) => (r.name || r.ig || "В").replace(/[^A-Za-zА-Яа-яЁё]/g, "").slice(0, 1).toUpperCase();

function Avatar({ r }: { r: Rep }) {
  return r.photo ? (
    <img className={s.repPhoto} src={src(r.photo)} alt="" />
  ) : (
    <span className={s.repPhoto} aria-hidden="true">
      {initials(r)}
    </span>
  );
}

function useCopied() {
  const [copied, setCopied] = useState("");
  const copy = (p: string) => {
    navigator.clipboard?.writeText(`+${p}`).catch(() => {});
    setCopied(p);
    setTimeout(() => setCopied((c) => (c === p ? "" : c)), 2600);
  };
  return { copied, copy };
}

// ссылка «Маршрут» — поиск адреса в Яндекс Картах
const mapHref = (m: string) => `https://yandex.ru/maps/?text=${encodeURIComponent(m)}`;
// Магазин/клуб (place) — заголовком, ниже «имя · телефон/адрес» (выбрано 27.11)
// btn — у карточки уже есть кнопка «Маршрут»: адрес простым текстом, без значка-метки (30.11)
function RepWho({ r, btn }: { r: Rep; btn?: boolean }) {
  const sub = repSub(r);
  // звонок + маршрут: «Позвонить» — обычной кнопкой справа, маршрут — иконкой-меткой рядом с адресом (27.11)
  if (r.phone && r.map)
    return (
      <div>
        <p className={s.repName}>{r.place || repTitle(r)}</p>
        {r.place && <p className={s.repSub}>{repTitle(r)}</p>}
        {btn ? (
          r.note && <p className={s.repSub}>{r.note}</p>
        ) : (
          <p className={s.repSub}>
            <A href={mapHref(r.map)} className={s.repAddrLink} title="Открыть маршрут">
              <span>
                <img src={routeIcon} alt="" width={16} height={16} />
              </span>
              {r.note || "Маршрут"}
            </A>
          </p>
        )}
      </div>
    );
  const title = r.place || repTitle(r);
  const line = r.place ? (sub ? `${repTitle(r)} · ${sub}` : repTitle(r)) : sub;
  return (
    <div>
      <p className={s.repName}>{title}</p>
      {line && <p className={s.repSub}>{line}</p>}
    </div>
  );
}

// магазин/офис/клуб — отдельной группой «Где купить» (28.11): своя карточка, у всех одна схема строк
const isPlace = (r: Rep) => !!r.place || /^(Магазин|Экомаркет|Офис|Фитнес|Аптека)/.test(r.name || "");
function PlaceWho({ r, btn }: { r: Rep; btn?: boolean }) {
  const title = r.place || r.name || "Магазин";
  // 28.11: как карточка человека — две строки: название и адрес; без адреса — телефон
  return (
    <div>
      <p className={s.repName}>{title}</p>
      {/* без адреса — «имя · телефон» (Фитнес-клуб XFIT · Фарида) */}
      {!(r.note || r.map) && (r.phone || r.place) && <p className={s.repSub}>{[r.place ? r.name : "", r.phone ? fmt(r.phone) : ""].filter(Boolean).join(" · ")}</p>}
      {(r.note || r.map) && (
        <p className={s.repSub}>
          {r.map && !btn ? ( /* 30.11: адрес со значком-меткой у всех, у кого есть маршрут (и без телефона — «БиоМир») */
            <A href={mapHref(r.map)} className={s.repAddrLink} title="Открыть маршрут">
              <span>
                <img src={routeIcon} alt="" width={16} height={16} />
              </span>
              {r.note || "Маршрут"}
            </A>
          ) : (
            r.note || null
          )}
        </p>
      )}
    </div>
  );
}
// заглушка аватара представителя без фото — в стиле значка магазина (28.11)
function PersonIcon() {
  return (
    <span className={s.placeIcon} aria-hidden="true">
      <Ico n="user" />
    </span>
  );
}
// значок магазина вместо фото, если фото нет
function PlaceIcon() {
  return (
    <span className={s.placeIcon} aria-hidden="true">
      <Ico n="shop" />
    </span>
  );
}

// города, где на МВ у всех карточек попапа кнопки под именем (30.11)
const STACK_M = ["Казань", "Ульяновск", "Альметьевск"];
function RepDialog({ city, onClose }: { city: City; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    // 30.11: пока окно открыто — кнопку «наверх» прячем, она перекрывает карточки
    document.documentElement.dataset.modal = "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    box.current?.focus();
    return () => {
      document.documentElement.style.overflow = "";
      delete document.documentElement.dataset.modal;
      window.removeEventListener("keydown", esc);
    };
  }, [onClose]);
  const n = city.reps.length;
  const people = city.reps.filter((r) => !isPlace(r));
  const places = city.reps.filter(isPlace);
  const order = [...people, ...places]; // индекс карточки = порядок замера stack
  // ДВ: кнопка сбоку от имени, если имя и подпись помещаются в строку; иначе кнопки вниз —
  // и у соседа по ряду тоже, чтобы ряд был ровным (договорились 27.11). Две кнопки — всегда вниз.
  const grid = useRef<HTMLDivElement>(null);
  const [stack, setStack] = useState<boolean[]>([]);
  useLayoutEffect(() => {
    const measure = () => {
      const el = grid.current;
      if (!el) return;
      const cols = n > 1 && window.matchMedia("(min-width: 1024px)").matches ? 2 : 1;
      // ряды считаем внутри каждой группы (представители / где купить)
      const res: boolean[] = [];
      el.querySelectorAll<HTMLElement>("[data-group]").forEach((g) => {
        const cards = Array.from(g.querySelectorAll<HTMLElement>("[data-rep]"));
        // замеряем в положении «кнопка справа»: data-stack временно снимаем и сразу возвращаем
        const prev = cards.map((c) => c.getAttribute("data-stack"));
        cards.forEach((c) => c.removeAttribute("data-stack"));
        const wraps = cards.map((c) => {
          // 30.11: на ДВ кнопки справа; вниз — только если справа не помещаются
          // (колонке текста остаётся меньше 170px или слово в ней не влезает). Замер — в положении «справа».
          if (window.matchMedia("(min-width: 1024px)").matches) {
            const who = c.querySelector<HTMLElement>(`.${s.repWho}`);
            const txt = c.querySelector<HTMLElement>(`.${s.repWho} > div`);
            if (!who || !txt) return false;
            // свободная ширина под текст: от начала текста до правого края колонки
            const free = who.getBoundingClientRect().right - txt.getBoundingClientRect().left;
            // 30.11: и если имя/адрес переносятся на 2+ строки (XFIT в Альметьевске)
            return free < 170 || Array.from(txt.querySelectorAll<HTMLElement>("p")).some((t) => t.scrollWidth > t.clientWidth + 1 || t.offsetHeight > parseFloat(getComputedStyle(t).lineHeight) * 1.5);
          }
          // 30.11: в Казани на МВ у всех кнопки внизу — однотипно
          if (STACK_M.includes(city.name)) return true;
          if (Array.from(c.querySelectorAll<HTMLElement>(`.${s.repChips} > a`)).filter((a) => a.offsetParent).length > 1) return true;
          return Array.from(c.querySelectorAll<HTMLElement>("p")).some((t) => t.offsetHeight > parseFloat(getComputedStyle(t).lineHeight) * 1.5);
        });
        cards.forEach((c, i) => prev[i] !== null && c.setAttribute("data-stack", prev[i]!));
        wraps.forEach((_, i) => res.push(wraps.slice(i - (i % cols), i - (i % cols) + cols).some(Boolean)));
      });
      setStack(res);
    };
    measure();
    // 28.11: окно появляется с анимацией (уже) и шрифт может догружаться — замер повторяем,
    // иначе карточки в Альметьевске ошибочно уходили в «кнопки снизу»
    const t1 = setTimeout(measure, 450);
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t1);
      window.removeEventListener("resize", measure);
    };
  }, [city, n]);
  const title = n > 1 ? `Представители в ${city.loc}` : `Заказать в ${city.loc}`;
  const lead = !n ? "Контакты представителя уточняются" : n > 1 ? "Выберите, с кем связаться для заказа" : "Свяжитесь с представителем для заказа";
  return (
    <div className={s.repLayer} onClick={onClose}>
      <div ref={box} className={s.repBox} data-one={n > 1 ? undefined : ""} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        {/* шапка — как блок «Стать партнёром»: фото травы под затемнением */}
        <div className={s.repTop}>
          <img src={src("/img/reviews-bg.webp")} alt="" aria-hidden="true" />
          <span className={s.repHandle} aria-hidden="true" />
          <div className={s.repHead}>
            <h3>{title}</h3>
            <button type="button" className={s.repClose} onClick={onClose} aria-label="Закрыть">
              <img src={closeWhiteIcon} alt="" width={20} height={20} />
            </button>
          </div>
          <p className={s.repLead}>{lead}</p>
          <a className={s.repCityLink} href={`${base}/gorod/${citySlug(city.name)}/`}>
            Страница города
            <Ico n="arrow-right" />
          </a>
        </div>
        <div ref={grid} className={s.repGrid}>
          {!n && (
            <div className={s.repCard} style={d(0)}>
              <div className={s.repWho}>
                <div>
                  <p className={s.repName}>Скоро появятся</p>
                  <p className={s.repSub}>Пока напишите Алине — она подскажет, где купить сок в вашем городе.</p>
                </div>
              </div>
              <div className={s.repChips}>
                <A href={links.consult} className={s.repChip} data-main="">
                  Написать Алине
                </A>
              </div>
            </div>
          )}
          {[order].map((list, gi) =>
            list.length ? (
              <div key={gi} className={s.repGroup} data-group="">
                {list.map((r) => {
                  const k = order.indexOf(r);
                  const place = isPlace(r);
                  return (
                    <div key={k} className={s.repCard} data-rep="" data-place={place || undefined} data-photo={r.photo ? "" : undefined} data-stack={stack[k] || undefined} style={d(k)}>
                      <div className={s.repWho}>
                        {/* фото есть не у всех: у человека без фото круг не показываем, у места — значок магазина */}
                        {r.photo ? <img className={s.repPhoto} src={src(r.photo)} alt="" loading="lazy" /> : place ? <PlaceIcon /> : <PersonIcon />}
                        {place ? <PlaceWho r={r} btn={!!r.map && !r.phone} /> : <RepWho r={r} btn={!!r.map && !r.phone} />}
                      </div>
                      {(r.phone || r.vk || r.map) && (
                        <div className={s.repChips}>
                          {r.phone && (
                            <a href={tel(r.phone)} className={s.repChip}>
                              <img src={callIcon} alt="" width={24} height={24} />
                              <span className={s.chipTxt}>Позвонить</span>
                            </a>
                          )}
                          {r.map && (
                            // 30.11: звонок + адрес — на МВ второй кнопкой «Маршрут» (data-mob, на ДВ скрыта — там метка у адреса)
                            <A href={mapHref(r.map)} className={s.repChip} data-mob={r.phone ? "" : undefined}>
                              <img src={routeIcon} alt="" width={24} height={24} />
                              <span className={s.chipTxt}>Маршрут</span>
                            </A>
                          )}
                          {r.vk && (
                            <A href={r.vk} className={s.repChip} aria-label="ВКонтакте" title="ВКонтакте">
                              <img src={vkIcon} alt="" width={24} height={24} />
                              <span className={s.chipTxt}>ВКонтакте</span>
                            </A>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}

// поле поиска городов: на ДВ — справа от заголовка, на МВ — над списком
function CitySearch(props: {
  q: string;
  setQ: (v: string) => void;
  setFocus: (v: boolean) => void;
  focus: boolean;
  typed: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  className: string;
  count?: number;
}) {
  const { q, setQ, setFocus, focus, typed, inputRef, className, count } = props;
  return (
    <label className={className} data-filled={q ? "" : undefined}>
      <Search />
      <input
        ref={inputRef}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        aria-label="Поиск города"
        enterKeyHint="search"
        autoComplete="off"
      />
      {!q && (
        <span className={s.hint} data-typing={focus ? undefined : ""} aria-hidden="true">
          {typed}
        </span>
      )}
      {q && count !== undefined && count > 0 && <span className={s.searchCount}>{plural(count)}</span>}
      {q && (
        <button type="button" className={s.searchClear} onClick={() => setQ("")} aria-label="Очистить поиск">
          <Close />
        </button>
      )}
    </label>
  );
}

// пустой результат поиска — общий для ДВ и МВ
function CityEmpty({ onReset }: { onReset: () => void }) {
  return (
    <div className={s.empty}>
      <p className={s.emptyTitle}>Город не найден</p>
      <p className={s.emptyText}>Проверьте название города или&nbsp;измените запрос.</p>
      <button type="button" className={s.emptyReset} onClick={onReset}>
        Сбросить поиск
      </button>
    </div>
  );
}

function Cities() {
  const fly = useContext(FlyReps);
  const secRef = useRef<HTMLElement>(null);
  useFlyReps(secRef, fly);
  const [open, setOpen] = useState<City | null>(null);
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("city");
    const hit = c && shownCities.find((x) => x.name === c);
    if (hit) { setOpen(hit); document.getElementById("cities")?.scrollIntoView(); }
  }, []);
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [focus, setFocus] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const inputD = useRef<HTMLInputElement>(null);
  // подсказка «печатается»: город набирается по буквам, держится, стирается — и следующий.
  // При фокусе замирает на целом слове.
  const [typed, setTyped] = useState(cities.hints[0]);
  const hintAt = useRef({ k: 0, n: cities.hints[0].length, dir: -1 });
  useEffect(() => {
    if (q) return;
    const st = hintAt.current;
    if (focus) {
      st.n = cities.hints[st.k].length;
      st.dir = -1;
      setTyped(cities.hints[st.k]);
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      const word = cities.hints[st.k];
      let wait = st.dir > 0 ? 110 : 55;
      st.n += st.dir;
      if (st.n >= word.length) {
        st.n = word.length;
        st.dir = -1;
        wait = 1800; // слово набрано — пауза
      } else if (st.n <= 0) {
        st.n = 0;
        st.dir = 1;
        st.k = (st.k + 1) % cities.hints.length;
        wait = 350;
      }
      setTyped(cities.hints[st.k].slice(0, st.n));
      t = setTimeout(step, wait);
    };
    t = setTimeout(step, 1800);
    return () => clearTimeout(t);
  }, [focus, q]);
  // пустой поиск в фокусе + начали прокручивать страницу → снимаем фокус (курсор не мигает зря).
  // Запоминаем, где был фокус: на МВ клавиатура сама сдвигает страницу при фокусе — это не считаем.
  const qRef = useRef(q);
  qRef.current = q;
  useEffect(() => {
    let at = { y: 0, t: 0 };
    const onFocus = (e: FocusEvent) => {
      if ((e.target as HTMLElement)?.matches?.("#cities input[type=search]")) at = { y: scrollY, t: performance.now() };
    };
    const onScroll = () => {
      const el = document.activeElement as HTMLInputElement | null;
      if (!el?.matches?.("#cities input[type=search]") || qRef.current) return;
      if (performance.now() - at.t < 600 || Math.abs(scrollY - at.y) < 60) return;
      el.blur();
    };
    document.addEventListener("focusin", onFocus);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  const query = q.trim().toLowerCase();
  const found = useMemo(() => (query ? shownCities.filter((c) => c.name.toLowerCase().includes(query)) : null), [query]);
  const reset = () => {
    setQ("");
    // фокус в то поле, которое сейчас видно (ДВ или МВ)
    (inputD.current?.offsetParent ? inputD.current : input.current)?.focus();
  };
  // ДВ: найденные города (или все) — сетка в три колонки, заполняется по строкам
  const listD = found ?? shownCities;
  const searchProps = { q, setQ, setFocus, focus, typed };

  return (
    <section ref={secRef} className={s.cities} id="cities">
      <div className={s.citiesTop} data-reveal>
      <div className={s.citiesHead}>
          <h2 className={s.h2}>{cities.title}</h2>
          <p>{cities.lead}</p>
        </div>
        <CitySearch {...searchProps} inputRef={inputD} className={s.search} count={found?.length} />
      </div>

      {/* ДВ: сетка всегда в DOM — при пересоздании data-reveal снова прятал бы её,
          и после очистки поиска города пропадали */}
      {found && !found.length && (
        <div className={s.cityEmptyD}>
          <CityEmpty onReset={reset} />
        </div>
      )}
      <ul className={s.cityCols} data-reveal={fly ? undefined : ""} data-search={found ? "" : undefined} style={found && !found.length ? { display: "none" } : undefined}>
        {listD.map((c2, k) => (
          <CityItem key={c2.name} city={c2} onOpen={setOpen} pos={colPos(k, listD.length)} />
        ))}
      </ul>

      {/* МВ */}
      <div className={s.cityM}>
        <CitySearch {...searchProps} inputRef={input} className={s.search} />

        {found ? (
          found.length ? (
            <>
              <p className={s.found}>{plural(found.length)}</p>
              <ul className={s.cityList}>
                {found.map((c) => (
                  <CityItem key={c.name} city={c} onOpen={setOpen} />
                ))}
              </ul>
              <button type="button" className={s.toggle} onClick={reset}>
                Очистить поиск
              </button>
            </>
          ) : (
            <CityEmpty onReset={reset} />
          )
        ) : (
          <>
            <ul className={s.cityList}>
              {shownCities.map((c, k) => (k < DEFAULT_COUNT || all ? <CityItem key={c.name} city={c} onOpen={setOpen} /> : null))}
            </ul>
            <button type="button" className={s.toggle} aria-expanded={all} onClick={() => setAll(!all)}>
              {all ? "Свернуть список" : `Все города · ${shownCities.length}`}
              <Chevron dir={all ? "up" : "down"} />
            </button>
          </>
        )}
      </div>

      {open && <RepDialog city={open} onClose={close} />}

      <div className={s.partner} data-reveal>
        <img src={src("/img/reviews-bg.webp")} alt="" aria-hidden="true" loading="lazy" />
        <p>{cities.partner}</p>
        <A href={links.partner} className={s.btnSecondary} data-label={cities.partnerCta}>
          {cities.partnerCta}
        </A>
      </div>
    </section>
  );
}

// ---------- 07 · история ----------
function Story() {
  return (
    <section className={s.story}>
      <h2 className={s.h2} data-reveal>
        {story.title}
      </h2>
      <div className={s.storyCard} data-reveal>
        <div className={s.storyText}>
          <h3>{story.name}</h3>
          {story.text.map((t, k) => (
            <p key={k}>{t}</p>
          ))}
          <A href={links.partner} className={s.btnPrimary}>
            {story.cta}
          </A>
        </div>
        <div className={s.storyImg}>
          <img src={src("/img/story.webp")} alt="Алина — основатель Витграсс" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

// ---------- 08 · вопросы ----------
function Faq({ data = faq }: { data?: { title: string; items: { q: string; a: string[]; contact?: boolean }[] } }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={s.faq} id="faq">
      <h2 className={s.h2} data-reveal>
        {data.title}
      </h2>
      <ul className={s.faqList}>
        {data.items.map((f, k) => (
          <li key={f.q} className={s.acc} data-open={open === k || undefined} data-reveal style={d(Math.min(k, 3))}>
            <button type="button" className={s.accHead} aria-expanded={open === k} aria-controls={`faq-${k}`} onClick={() => setOpen(open === k ? null : k)}>
              <span>{f.q}</span>
              <Chevron dir="down" />
            </button>
            <div className={s.accBody} id={`faq-${k}`} role="region">
              <div>
                <div className={s.accText}>
                  <Rich lines={f.a} />
                  {f.contact && (
                    <div className={s.accContact}>
                      <span>{faq.contactText}</span>
                      <a href={links.phone} className={`${s.repChip} ${s.accCall}`}>
                        <img src={callIcon} alt="" width={20} height={20} />
                        {faq.contactCall}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- 09 · контакты ----------
function Contacts() {
  return (
    <section className={s.contacts} id="contacts">
      <picture className={s.contactsBg}>
        <source media="(max-width: 1023px)" srcSet={src("/img/contact-bg-m.webp")} />
        <img src={src("/img/contact-bg.webp")} alt="" aria-hidden="true" loading="lazy" />
      </picture>
      <div className={s.contactsCard} data-reveal>
        <div>
          <h2>{contacts.title}</h2>
          <p className={s.leadD}>{contacts.lead}</p>
          <p className={s.leadM}>{contacts.leadMobile}</p>
        </div>
        <div className={s.contactsBtns}>
          <a href={links.phone} className={s.btnPrimary}>
            {contacts.call}
          </a>
          <A href={links.whatsapp} className={s.btnOutlineGreen} data-label={contacts.write}>
            {contacts.write}
          </A>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={s.footer}>
      <Logo className={s.logo} foot />
      <nav className={s.footNav} aria-label="Контакты">
        <a href={links.phone} className={`${s.navLink} ${s.footPhone}`}>
          <img src={callIcon} alt="" width={24} height={24} />
          {links.phoneText}
        </a>
        {/* Instagram из подвала убран 23.11 */}
      </nav>
      {/* 30.11: нижняя строка — копирайт и подпись разработчика (Анна, ссылка на её MAX) */}
      <div className={s.footBottom}>
        {/* только текущий год: в логотипе «since 2004», а сок — с 2019, чтобы не было двух разных дат рядом */}
        <span>© {new Date().getFullYear()} BODAI</span>
        <span>
          Дизайн и разработка —{" "}
          <a href={DEV_HREF} target="_blank" rel="noopener">
            Анна
          </a>
        </span>
      </div>
    </footer>
  );
}

// ---------- страница товара «Замороженный сок» (/sok-vitgrass) ----------
// Структура: крошки → первый экран товара → что такое → от зерна до пользы → свойства → как принимать →
// разморозка → сок или капсулы → где купить (города с окнами представителей) → вопросы → отзывы → другие продукты.
// Для поиска: один h1, заголовки h2 по смыслу, JSON-LD Product + FAQPage + BreadcrumbList.
const plain = (l: string) => l.replace(/\*\*/g, "").replace(/^- /, "").replace(/\[(.+?)\]\((.+?)\)/g, "$1");
function JuiceLd() {
  const url = `${base}/${juicePage.slug}/`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: juicePage.h1,
      description: juicePage.seo.description,
      image: juicePage.imgs.map((i) => src(i)),
      brand: { "@type": "Brand", name: "BODAI" },
      category: "Сок ростков пшеницы",
      url,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a.map(plain).join(" ") } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Продукция", item: `${base}/#products` },
        { "@type": "ListItem", position: 3, name: juicePage.crumb },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}

// значки страниц товаров — Iconsax (ключи из content.ts)
const P_ICONS: Record<string, IconName> = {
  grain: "wheat", sprout: "tree", drop: "drop", snow: "snow", moon: "moon", glass: "glass",
  timer: "timer", bag: "bag", berry: "apple", leaf: "leaf", bread: "cake",
};
const PIcon = ({ k }: { k: string }) => (
  <span className={s.pIco} aria-hidden="true">
    <Ico n={P_ICONS[k]} />
  </span>
);

// ---------- общие блоки страниц товаров (27.11, ред. 2) ----------

// крупный текст с выделением **слов**
const Marked = ({ text }: { text: string }) => (
  <>
    {text.split(/\*\*(.+?)\*\*/g).map((part, k) => (k % 2 ? <mark key={k}>{part}</mark> : part))}
  </>
);

// «Что такое…»: по центру — заголовок, крупный текст с выделением и 4 пункта со значками
function WhatCenter({ title, lead, points }: { title: string; lead: string; points: [string, string, string][] }) {
  return (
    <section className={s.pWhatC}>
      <div className={s.pWhatCBox}>
        <h2 className={s.h2} data-reveal>
          {title}
        </h2>
        <p className={s.pWhatCLead} data-reveal style={d(1)}>
          <Marked text={lead} />
        </p>
        <ul>
          {points.map(([ic, t, x], k) => (
            <li key={t} data-reveal style={d(k + 2)} data-ic={ic}>
              <h3>{t}</h3>
              <p>{x}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// «От зерна до…»: карточки шагов «волной» — фото сверху, текст на белом, стрелки между шагами.
// На МВ — лента со свайпом.
function Steps({ title, lead, items }: { title: string; lead: string; items: [string, string, string][] }) {
  return (
    <section className={s.pSteps2}>
      <div className={s.pHead} data-reveal>
        <h2 className={s.h2}>{title}</h2>
        <p>{lead}</p>
      </div>
      <ol>
        {items.map(([img, t, x], k) => (
          <li key={t} data-reveal style={d(k)} data-last={k === items.length - 1 || undefined}>
            <div className={s.pStepImg}>
              <img src={src(img)} alt={t} loading="lazy" />
              <span>{k + 1}</span>
            </div>
            <h3>{t}</h3>
            <p>{x}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// «Как разморозить»: одна большая карточка — жёлтая полоса «10 минут» и 4 способа колонками
function ThawCard({ data }: { data: { title: string; lead: string; badge: string[]; items: [string, string, string, string, string][]; note: string } }) {
  return (
    <section className={s.pThaw3} id="thaw">
      <div className={s.pHead} data-reveal>
        <h2 className={s.h2}>{data.title}</h2>
        <p>{data.lead}</p>
      </div>
      <div className={s.pThawCard} data-reveal>
        <ul>
          {data.items.map(([ic, , t, x], k) => (
            <li key={t} data-reveal style={d(k)}>
              <PIcon k={ic} />
              {/* 30.11: один заголовок на шаг; время — в тексте */}
              <h3>{t}</h3>
              <p>{x}</p>
            </li>
          ))}
        </ul>
        <p className={s.pThawFoot}>
          <PIcon k="snow" />
          {data.note}
        </p>
      </div>
    </section>
  );
}

type CmpData = {
  title: string;
  lead: string;
  juice: { name: string; img: string; tag: string };
  caps: { name: string; img: string; tag: string };
  rows: [string, string, string][];
  checks: [string, boolean, boolean][];
};
const CmpPic = ({ p }: { p: { name: string; img: string } }) =>
  p.img ? (
    <img src={src(p.img)} alt={p.name} loading="lazy" />
  ) : (
    <span className={s.pVsBlank} aria-hidden="true">
      <PIcon k="bread" />
    </span>
  );

// Сравнение двух товаров: ДВ — таблица с галочками (галочки одинаковые у обоих), МВ — переключатель и карточка
function Versus({ data, juiceAction, capsAction }: { data: CmpData; juiceAction: ReactNode; capsAction: ReactNode }) {
  const [tab, setTab] = useState(0);
  const cols = [
    { ...data.juice, vals: data.rows.map((r) => r[1]), action: juiceAction },
    { ...data.caps, vals: data.rows.map((r) => r[2]), action: capsAction },
  ];
  return (
    <section className={s.pChk}>
      <div className={s.pHead} data-reveal>
        <h2 className={s.h2}>{data.title}</h2>
        <p>{data.lead}</p>
      </div>

      {/* ДВ: таблица */}
      <div className={`${s.pChkBox} ${s.onlyDesk}`} data-reveal>
        <div className={s.pChkRow} data-head="">
          <span />
          {[data.juice, data.caps].map((p) => (
            <div key={p.name} className={s.pChkProd}>
              <CmpPic p={p} />
              <h3>{p.name}</h3>
            </div>
          ))}
        </div>
        {data.checks.map(([label, a, b], k) => (
          <div key={label} className={s.pChkRow}>
            <span>{label}</span>
            {[a, b].map((on, i) => (
              <span key={i} className={s.pChkMark} data-on={on || undefined} style={d(k)} aria-label={on ? "есть" : "нет"} />
            ))}
          </div>
        ))}
        <div className={s.pChkRow} data-foot="">
          <span />
          <div>{juiceAction}</div>
          <div>{capsAction}</div>
        </div>
      </div>

      {/* МВ: переключатель + одна карточка */}
      <div className={s.onlyMob}>
        <div className={s.pCmpTabs} role="tablist" aria-label="Что сравнить">
          {cols.map((c, k) => (
            <button key={c.name} type="button" role="tab" aria-selected={tab === k} data-on={tab === k || undefined} onClick={() => setTab(k)}>
              {c.tag}
            </button>
          ))}
        </div>
        {cols.map((c, k) => (
          <article key={c.name} className={s.pCmpCol} data-on={tab === k || undefined}>
            <div className={s.pCmpPic}>
              <CmpPic p={c} />
            </div>
            <h3>{c.name}</h3>
            {c.vals.map((v, i) => (
              <div key={data.rows[i][0]} className={s.pCmpRow}>
                <small>{data.rows[i][0]}</small>
                <p>{v}</p>
              </div>
            ))}
            {c.action && <div className={s.pCmpAct}>{c.action}</div>}
          </article>
        ))}
      </div>
    </section>
  );
}

// баннер «другой формат сока» вместо сравнения (27.11)
function CrossBanner({ data, action }: { data: { title: string; text: string; img: string; page: string; more: string }; action?: ReactNode }) {
  return (
    <section className={s.pCross}>
      <div className={s.pCrossBox} data-reveal>
        <img src={src(data.img)} alt="" loading="lazy" />
        <div>
          <h2>{data.title}</h2>
          <p>{data.text}</p>
          <div className={s.pCrossBtns}>
            <a href={`${base}/${data.page}/`} className={s.btnSecondary} data-label={data.more}>
              {data.more}
            </a>
            {action}
          </div>
        </div>
      </div>
    </section>
  );
}

// Кнопка «наверх»: появляется, когда человек ушёл ниже первого экрана и начал листать вверх
function ToTop() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const y = window.scrollY;
      const v = y > window.innerHeight * 1.2 && y < last - 2 ? true : y > last + 2 || y < window.innerHeight * 0.8 ? false : null;
      if (v !== null) setOn((o) => (o === v ? o : v));
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <button
      type="button"
      className={s.toTop}
      data-on={on || undefined}
      aria-label="Наверх"
      tabIndex={on ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
    >
      <Ico n="arrow-up" />
    </button>
  );
}

// разметка товара для поиска — общая
function ProductLd({ name, desc, imgs, slug, crumb, category, faqItems }: { name: string; desc: string; imgs: string[]; slug: string; crumb: string; category: string; faqItems: { q: string; a: string[] }[] }) {
  const ld = [
    { "@context": "https://schema.org", "@type": "Product", name, description: desc, image: imgs.filter((i) => !i.endsWith(".mp4")).map((i) => src(i)), /* 30.11: видео в галерее — не в image */ brand: { "@type": "Brand", name: "BODAI" }, category, url: `${base}/${slug}/` },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqItems.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a.map(plain).join(" ") } })) },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Продукция", item: `${base}/#products` },
        { "@type": "ListItem", position: 3, name: crumb },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}

const Eyebrow = ({ text }: { text: string }) => (
  <p className={s.pEyebrow}>
    <Ico n="wheat" />
    {text}
  </p>
);

// карточка в «Другие продукты BODAI»: фото слева, теги и название справа, «Подробнее» стрелкой (27.11)
type OtherP = { name: string; img: string; page?: string; tags: string[]; shops?: Shop[] };
// 30.11: «Другие продукты / Продукция BODAI». Больше двух — на ДВ слайдер по две карточки со стрелками
// (иначе в сетке на две колонки остаётся дырка); на МВ — как было, списком.
function OthersBlock({ title, items }: { title: string; items: OtherP[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ start: true, end: false });
  const slider = items.length > 2;
  const upd = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setAt({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    if (!slider) return;
    upd();
    window.addEventListener("resize", upd);
    return () => window.removeEventListener("resize", upd);
  }, [slider, upd]);
  const go = (dir: number) => {
    const el = list.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: "smooth" });
  };
  return (
    <section className={s.pOthers}>
      <div className={s.oHead}>
        <h2 className={s.h2} data-reveal>
          {title}
        </h2>
        {slider && (
          <div className={s.oArrows}>
            <button type="button" aria-label="Назад" disabled={at.start} onClick={() => go(-1)}>
              <Ico n="chev-left" />
            </button>
            <button type="button" aria-label="Дальше" disabled={at.end} onClick={() => go(1)}>
              <Ico n="chev-right" />
            </button>
          </div>
        )}
      </div>
      <ul ref={list} className={s.oGrid} data-slider={slider || undefined} onScroll={slider ? upd : undefined}>
        {items.map((p, k) => (
          <OtherCard key={p.name} p={p} k={k} />
        ))}
      </ul>
    </section>
  );
}
function OtherCard({ p, k }: { p: OtherP; k: number }) {
  const href = `${base}/${p.page}/`;
  return (
    <li className={s.oCard} data-reveal style={d(k)}>
      <a href={href} className={s.oCardLink}>
        <span className={s.oCardImg}>
          <img src={src(p.img)} alt={p.name} loading="lazy" />
        </span>
        <span className={s.oCardText}>
          <span className={s.tags}>
            {p.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </span>
          <b>{p.name}</b>
          <span className={s.oCardMore}>
            Подробнее
            <Ico n="arrow-right" />
          </span>
        </span>
      </a>
    </li>
  );
}
const productList = () => products.items as unknown as OtherP[];

// хук: true, когда элемент впервые попал в экран (для запуска анимаций один раз)
function useSeen<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setSeen(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

// «Как принимать» (сок): три стакана наполняются до 15 / 30 / 90 мл, числа считаются вместе с уровнем
function DoseGlasses({ title, lead, items }: { title: string; lead: string; items: [number, string, string][] }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const max = Math.max(...items.map((x) => x[0]));
  return (
    <section className={s.pDose} id="dose">
      <div ref={ref} className={s.pDoseBox} data-seen={seen || undefined}>
        <div className={s.pDoseHead} data-reveal>
          <h2>{title}</h2>
          <p>{lead}</p>
        </div>
        <ol className={s.pGlasses}>
          {items.map(([ml, a, b], k) => {
            // высота сока внутри бокала: дно y=128, верх y=24 (полный = 90 мл)
            const top = 128 - (ml / max) * 92;
            const id = `gl${k}`;
            return (
              <li key={a} style={{ "--d": k, "--top": top } as CSSProperties}>
                <svg className={s.pGlass2} viewBox="0 0 100 140" aria-hidden="true">
                  <defs>
                    <clipPath id={id}>
                      <path d="M18 14h64l-7 112a8 8 0 0 1-8 7.5H33a8 8 0 0 1-8-7.5Z" />
                    </clipPath>
                    <linearGradient id={`${id}j`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#9be15d" />
                      <stop offset="0.5" stopColor="#3fae3a" />
                      <stop offset="1" stopColor="#1d7a2c" />
                    </linearGradient>
                  </defs>
                  <g clipPath={`url(#${id})`}>
                    <g className={s.pJuice}>
                      <path className={s.pWave} d="M-100 0 Q-87.5 -5 -75 0 T-50 0 T-25 0 T0 0 T25 0 T50 0 T75 0 T100 0 T125 0 T150 0 V160 H-100 Z" fill={`url(#${id}j)`} />
                      <path className={s.pWave2} d="M-100 3 Q-87.5 -2 -75 3 T-50 3 T-25 3 T0 3 T25 3 T50 3 T75 3 T100 3 T125 3 T150 3 V160 H-100 Z" fill="rgba(255,255,255,0.16)" />
                      <circle className={s.pBub} cx="40" cy="40" r="2.2" />
                      <circle className={s.pBub} cx="58" cy="60" r="1.6" />
                      <circle className={s.pBub} cx="48" cy="80" r="1.9" />
                    </g>
                  </g>
                  {/* стекло: контур, блик, толстое дно */}
                  <path d="M18 14h64l-7 112a8 8 0 0 1-8 7.5H33a8 8 0 0 1-8-7.5Z" className={s.pGlassBody} />
                  <path d="M27 22 L32 118" className={s.pGlassShine} />
                  <path d="M26 126h48" className={s.pGlassBase} />
                  <ellipse cx="50" cy="14" rx="32" ry="3.5" className={s.pGlassRim} />
                </svg>
                <b>
                  {k === items.length - 1 ? "до " : ""}
                  <CountUp to={ml} run={seen} suffix=" мл" />
                </b>
                <span>{a}</span>
                <p>{b}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// «Как принимать» (капсулы): календарь курса — 30 дней по 2 капсулы, дни «закрашиваются» по очереди
function DoseCourse({ title, lead, days, perDay }: { title: string; lead: string; days: number; perDay: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <section className={s.pDose}>
      <div ref={ref} className={`${s.pDoseBox} ${s.pCourse}`} data-seen={seen || undefined}>
        <div className={s.pDoseHead} data-reveal>
          <h2>{title}</h2>
          <p>{lead}</p>
          <div className={s.pCourseSum}>
            <b>
              <CountUp to={perDay} run={seen} />
            </b>
            <span>капсулы в день</span>
            <em>×</em>
            <b>
              <CountUp to={days} run={seen} />
            </b>
            <span>дней курса</span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- страница «Сублимированный сок в капсулах» (/sublimirovannyj-sok) ----------
function CapsPage() {
  const c = capsPage;
  const caps = products.items.find((p) => "page" in p && p.page === c.slug) as unknown as { shops: Shop[] };
  return (
    <>
      <ProductLd name={c.h1} desc={c.seo.description} imgs={c.imgs} slug={c.slug} crumb={c.crumb} category="Сок ростков пшеницы сублимированный" faqItems={c.faq.items} />
      <nav className={s.crumbs} aria-label="Хлебные крошки">
        <a href={`${base}/`}>Главная</a>
        <span aria-hidden="true">/</span>
        <a href={`${base}/#products`}>Продукция</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{c.crumb}</span>
      </nav>

      <section className={s.pHero}>
        <PGallery imgs={c.imgs} alt={c.h1} />
        <div className={s.pHeroText} data-reveal style={d(1)}>
          <h1>{c.h1}</h1>
          <p className={s.pLead}>{c.lead}</p>
          <p className={`${s.tags} ${s.pTags}`}>
            {c.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
          <p className={s.pInfo}>
            {c.ctaNote}
          </p>
          <ul className={s.pFacts}>
            {c.facts.map(([n, t]) => (
              <li key={t}>
                <b>{n}</b>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className={s.pBuyShops}>
            <ShopButtons shops={caps.shops} />
          </div>
        </div>
      </section>

      <WhatCenter title={c.what.title} lead={c.what.lead} points={c.what.points} />
      <Compound alt />


      <CrossBanner data={c.cross} />

      <Faq data={c.faq} />
      <Reviews />

      <section className={s.pFinal} data-reveal>
        <div>
          <h2>Сок витграсс всегда с собой</h2>
          <p>60 капсул — курс на 30 дней</p>
        </div>
        <ShopButtons shops={caps.shops} />
      </section>

      <section className={s.pOthers}>
        <h2 className={s.h2} data-reveal>
          {c.others}
        </h2>
        <ul className={s.oGrid}>
          {productList()
            .filter((p) => p.page && ["sok-vitgrass", "muka-fioletovaya"].includes(p.page))
            .map((p, k) => (
              <OtherCard key={p.name} p={p} k={k} />
            ))}
        </ul>
      </section>
    </>
  );
}

const MENU_JUICE: PageMenu = {
  slug: "sok-vitgrass",
  links: [
    { label: "Как принимать", id: "dose" },
    { label: "Как разморозить", id: "thaw" },
    { label: "Представители", id: "cities" },
    { label: "Вопросы", id: "faq" },
    { label: "Отзывы", id: "reviews" },
  ],
};
const MENU_CAPS: PageMenu = {
  slug: "sublimirovannyj-sok",
  links: [
    { label: "Вопросы", id: "faq" },
    { label: "Отзывы", id: "reviews" },
  ],
};
const MENU_FLOUR: PageMenu = {
  slug: "muka-fioletovaya",
  links: [
    { label: "Что испечь", id: "bake" },
    { label: "Вопросы", id: "faq" },
  ],
};

export function ProductCaps() {
  useReveal();
  return (
    <OnHome.Provider value={false}>
      <PageNav.Provider value={MENU_CAPS}>
      <Brand.Provider value="bodai">
        <div className={`${s.bodai} ${s.capsHead}`}>
          <Header />
          <main className={s.pMain}>
            <CapsPage />
            <Contacts />
          </main>
          <Footer />
          <ToTop />
        </div>
      </Brand.Provider>
      </PageNav.Provider>
    </OnHome.Provider>
  );
}

function JuicePage() {
  const j = juicePage;
  return (
    <>
      <JuiceLd />
      <nav className={s.crumbs} aria-label="Хлебные крошки">
        <a href={`${base}/`}>Главная</a>
        <span aria-hidden="true">/</span>
        <a href={`${base}/#products`}>Продукция</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{j.crumb}</span>
      </nav>

      {/* первый экран товара */}
      <section className={s.pHero}>
        <PGallery imgs={j.imgs} alt={j.h1} />
        <div className={s.pHeroText} data-reveal style={d(1)}>
          <h1>{j.h1}</h1>
          <p className={s.pLead}>{j.lead}</p>
          <p className={`${s.tags} ${s.pTags}`}>
            {j.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
          <p className={s.pInfo}>
            {j.ctaNote}
          </p>
          <ul className={s.pFacts}>
            {j.facts.map(([n, t]) => (
              <li key={t}>
                <b>{n}</b>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className={s.pBuy}>
            <a href="#cities" className={s.btnPrimary}>
              {j.cta}
            </a>
          </div>
        </div>
      </section>

      <WhatCenter title={j.what.title} lead={j.what.lead} points={j.what.points} />


      <Compound alt />

      {/* как принимать: шаги привыкания + советы */}
      <DoseGlasses title={j.dose.title} lead={j.dose.lead} items={j.dose.items} />

      <ThawCard data={j.thaw} />

      <CrossBanner data={j.cross} />

      <Cities />
      <Faq />
      <Reviews />

      <section className={s.pOthers}>
        <h2 className={s.h2} data-reveal>
          {j.others}
        </h2>
        <ul className={s.oGrid}>
          {productList()
            .filter((p) => p.page && ["sublimirovannyj-sok", "muka-fioletovaya"].includes(p.page))
            .map((p, k) => (
              <OtherCard key={p.name} p={p} k={k} />
            ))}
        </ul>
      </section>
    </>
  );
}

export function ProductJuice() {
  useReveal();
  return (
    <OnHome.Provider value={false}>
      <PageNav.Provider value={MENU_JUICE}>
      <Brand.Provider value="bodai">
        <FlyReps.Provider value={true}>
        <div className={`${s.bodai} ${s.capsHead}`}>
          <Header />
          <main className={s.pMain}>
            <JuicePage />
            <Contacts />
          </main>
          <Footer />
          <ToTop />
        </div>
        </FlyReps.Provider>
      </Brand.Provider>
      </PageNav.Provider>
    </OnHome.Provider>
  );
}

// ---------- страница товара «Мука из фиолетовой пшеницы» (/muka-fioletovaya) ----------
function FlourLd() {
  const f = flourPage;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: f.h1,
      description: f.seo.description,
      image: f.imgs.map((i) => src(i)),
      brand: { "@type": "Brand", name: "BODAI" },
      category: "Мука цельнозерновая",
      url: `${base}/${f.slug}/`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: f.faq.items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a.map(plain).join(" ") } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Главная", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Продукция", item: `${base}/#products` },
        { "@type": "ListItem", position: 3, name: f.crumb },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}

// галерея товара: большое фото + превью, смена кадра с плавным появлением
function PGallery({ imgs, alt }: { imgs: string[]; alt: string }) {
  const [i, setI] = useState(0);
  // стрелки ← → на клавиатуре листают фото (если фокус не в поле ввода и не открыто окно)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [role=dialog]") || document.querySelector("[role=dialog]")) return;
      e.preventDefault();
      setI((k) => (k + (e.key === "ArrowRight" ? 1 : -1) + imgs.length) % imgs.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [imgs.length]);
  // 30.11: миниатюр может быть много — лента прокручивается, выбранная подкручивается в видимую часть
  const thumbs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = thumbs.current;
    const b = box?.children[i] as HTMLElement | undefined;
    if (!box || !b) return;
    const v = box.scrollHeight > box.clientHeight + 1;
    if (v) box.scrollTo({ top: b.offsetTop - (box.clientHeight - b.offsetHeight) / 2, behavior: "smooth" });
    else box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [i]);
  // 30.11: ДВ — стрелки листания колонки миниатюр: вниз (если ниже ещё есть) и наверх (если уже прокрутили)
  const [edge, setEdge] = useState({ up: false, down: false });
  useEffect(() => {
    const box = thumbs.current;
    if (!box) return;
    const upd = () => {
      const v = box.scrollHeight > box.clientHeight + 1;
      setEdge({ up: v && box.scrollTop > 4, down: v && box.scrollTop + box.clientHeight < box.scrollHeight - 4 });
    };
    upd();
    box.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    const t = setTimeout(upd, 600); // после загрузки миниатюр
    return () => {
      box.removeEventListener("scroll", upd);
      window.removeEventListener("resize", upd);
      clearTimeout(t);
    };
  }, [imgs.length]);
  const page = (d: number) => {
    const box = thumbs.current;
    if (box) box.scrollBy({ top: d * (box.clientHeight - 98), behavior: "smooth" });
  };
  // карточки с текстом (маркетплейс, /img/card-*) показываем целиком, без обрезки
  const fit = (m: string) => (/\/card-|caps-info/.test(m) ? "" : undefined);
  // 30.11: видео в галерее — /video/x.mp4, обложка /img/x.webp; крутится само, без звука, по кругу
  const isVid = (m: string) => m.endsWith(".mp4");
  const poster = (m: string) => m.replace("/video/", "/img/").replace(/\.mp4$/, ".webp");
  return (
    <div className={s.pGal} data-reveal>
      <div className={s.pGalMain} data-contain={fit(imgs[i])}>
        {isVid(imgs[i]) ? (
          <video key={i} src={src(imgs[i])} poster={src(poster(imgs[i]))} autoPlay muted loop playsInline preload="metadata" aria-label={`${alt} — видео с производства`} />
        ) : (
          <img key={i} src={src(imgs[i])} alt={`${alt} — фото ${i + 1}`} />
        )}
      </div>
      <div className={s.pGalSide}>
        <div className={s.pGalThumbs} ref={thumbs}>
          {imgs.map((m, k) => (
            <button key={m} type="button" data-on={k === i || undefined} data-video={isVid(m) || undefined} onClick={() => setI(k)} aria-label={isVid(m) ? `Видео ${k + 1}` : `Фото ${k + 1}`}>
              <img src={src(isVid(m) ? poster(m) : m)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
        <button type="button" className={s.pGalArrow} data-dir="up" data-show={edge.up || undefined} onClick={() => page(-1)} aria-label="Листать наверх" tabIndex={edge.up ? 0 : -1}>
          <Ico n="arrow-up" />
        </button>
        <button type="button" className={s.pGalArrow} data-dir="down" data-show={edge.down || undefined} onClick={() => page(1)} aria-label="Листать вниз" tabIndex={edge.down ? 0 : -1}>
          <Ico n="arrow-up" />
        </button>
      </div>
    </div>
  );
}

function FlourPage() {
  const f = flourPage;
  const flour = products.items.find((p) => p.name.startsWith("Мука")) as unknown as { shops: Shop[] };
  return (
    <>
      <FlourLd />
      <nav className={s.crumbs} aria-label="Хлебные крошки">
        <a href={`${base}/`}>Главная</a>
        <span aria-hidden="true">/</span>
        <a href={`${base}/#products`}>Продукция</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{f.crumb}</span>
      </nav>

      <section className={s.pHero}>
        <PGallery imgs={f.imgs} alt={f.h1} />
        <div className={s.pHeroText} data-reveal style={d(1)}>
          <h1>{f.h1}</h1>
          <p className={s.pLead}>{f.lead}</p>
          <p className={`${s.tags} ${s.pTags}`}>
            {f.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </p>
          <p className={s.pInfo}>
            {f.ctaNote}
          </p>
          <ul className={s.pFacts}>
            {f.facts.map(([n, t]) => (
              <li key={t}>
                <b>{n}</b>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <div className={s.pBuyShops}>
            <ShopButtons shops={flour.shops} />
          </div>
        </div>
      </section>

      <WhatCenter title={f.what.title} lead={f.what.lead} points={f.what.points} />


      <section className={s.pBake} id="bake">
        <div className={s.pHead} data-reveal>
          <h2 className={s.h2}>{f.bake.title}</h2>
          <p>{f.bake.lead}</p>
        </div>
        <ul>
          {f.bake.items.map(([img, t, x], k) => (
            <li key={t} data-reveal style={d(k)}>
              <div>
                <img src={src(img)} alt={t} loading="lazy" />
              </div>
              <h3>{t}</h3>
              <p>{x}</p>
            </li>
          ))}
        </ul>
      </section>

      <Faq data={f.faq} />

      <section className={s.pFinal} data-reveal>
        <div>
          <h2>Попробуйте фиолетовую муку</h2>
          <p>5 кг цельнозерновой муки из своего зерна</p>
        </div>
        <ShopButtons shops={flour.shops} />
      </section>

      <section className={s.pOthers}>
        <h2 className={s.h2} data-reveal>
          {f.others}
        </h2>
        <ul className={s.oGrid}>
          {productList()
            .filter((p) => p.page && ["sok-vitgrass", "sublimirovannyj-sok"].includes(p.page))
            .map((p, k) => (
              <OtherCard key={p.name} p={p} k={k} />
            ))}
        </ul>
      </section>
    </>
  );
}

export function ProductFlour() {
  useReveal();
  return (
    <OnHome.Provider value={false}>
      <PageNav.Provider value={MENU_FLOUR}>
      <Brand.Provider value="bodai">
        <div className={`${s.bodai} ${s.capsHead}`}>
          <Header />
          <main className={s.pMain}>
            <FlourPage />
            <Contacts />
          </main>
          <Footer />
          <ToTop />
        </div>
      </Brand.Provider>
      </PageNav.Provider>
    </OnHome.Provider>
  );
}

// появление блоков — один раз
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-revealed", "");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    document.documentElement.classList.add("motion-ready");
    return () => io.disconnect();
  }, []);
}

// тестовый фон: два слоя узора (дальний мельче и медленнее), сдвигаются от скролла и за мышью.
// Двигаем transform по кадрам (rAF), прогресс в ref — React не перерисовывается.
function BgLayers({ bg }: { bg: "dew" | "wheat" | "field" }) {
  const far = useRef<HTMLDivElement>(null);
  const near = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      m.tx = e.clientX / innerWidth - 0.5;
      m.ty = e.clientY / innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    let raf = 0;
    const tile = (el: HTMLDivElement | null) => (el ? parseFloat(getComputedStyle(el).backgroundSize) || 600 : 600);
    const tick = () => {
      m.x += (m.tx - m.x) * 0.06; // мягко догоняем курсор
      m.y += (m.ty - m.y) * 0.06;
      const sy = scrollY;
      for (const [el, k, amp] of [
        [far.current, 0.12, 10],
        [near.current, 0.3, 24],
      ] as const) {
        if (!el) continue;
        const t = tile(el);
        // скролл по модулю плитки — узор бесконечный, слой не уезжает
        const y = -((sy * k) % t) - m.y * amp;
        el.style.transform = `translate3d(${(-m.x * amp).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <>
      <div ref={far} className={s.bgLayer} data-bg={bg} data-depth="far" aria-hidden="true" />
      <div ref={near} className={s.bgLayer} data-bg={bg} data-depth="near" aria-hidden="true" />
    </>
  );
}

// bg — тестовый фон страницы (капли росы / колоски), только на тестовых страницах /test-dew и /test-wheat
// gallery — черновик галереи (варианты 1–3), только на тестовых /test-gallery-N
export default function Landing({ brand = "", bg, gallery, withStats, brandFont, withMap, productsV, flyReps, caps, textComm }: { textComm?: boolean; caps?: boolean; flyReps?: boolean | "directory"; brand?: "" | "bodai"; bg?: "dew" | "wheat" | "field"; gallery?: GalleryV; withStats?: boolean; brandFont?: boolean | "lora" | "playfair" | "prata"; withMap?: boolean | "faces" | "radar"; productsV?: number }) {
  useReveal();
  return (
    <Brand.Provider value={brand}>
    <FlyReps.Provider value={!!flyReps}>
    <div className={[brand === "bodai" ? s.bodai : "", brandFont ? s.brandFont : "", caps ? s.capsHead : "", textComm ? s.textComm : ""].join(" ").trim() || undefined} data-serif={typeof brandFont === "string" ? brandFont : undefined} style={brand ? undefined : { display: "contents" }}>
      {bg && <BgLayers bg={bg} />}
      <Header />
      <main>
        <Hero />
        <Products v={productsV} />
        <Compound alt={productsV === 5} />
        <Advantages />
        {withStats && <Stats />}
        {withMap === "radar" ? (
          <CityRadar />
        ) : withMap ? (
          <>
            <div className={s.onlyDesk}>
              <CityMap faces={withMap === "faces"} />
            </div>
            <div className={s.onlyMob}>
              <Cities />
            </div>
          </>
        ) : flyReps === "directory" ? (
          <RepDirectory />
        ) : (
          <Cities />
        )}
        <Story />
        {gallery && <Gallery v={gallery} />}
        <Reviews />
        <Faq />
        <Contacts />
      </main>
      <Footer />
      <ToTop />
    </div>
    </FlyReps.Provider>
    </Brand.Provider>
  );
}

// ---------- 29.11: страница города (/gorod/<slug>/) ----------
// Представители города сразу открыты карточками, ниже — польза сока (с главной и страницы сока),
// «Почему выбирают нас», вопросы, отзывы, соседние города. Для поиска: «сок витграсс в Казани».
const cityBySlug = (slug: string) => shownCities.find((c) => citySlug(c.name) === slug);
function nearCities(name: string, n = 6) {
  const p = MAP_PTS[name];
  return shownCities
    .filter((c) => c.name !== name && c.reps.length)
    .map((c) => ({ c, d: p && MAP_PTS[c.name] ? Math.hypot(MAP_PTS[c.name][0] - p[0], MAP_PTS[c.name][1] - p[1]) : 1e9 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.c);
}
const MENU_CITY: PageMenu = {
  slug: "",
  links: [
    { label: "Представители", id: "reps" },
    { label: "О соке", id: "juice" },
    { label: "Польза сока", id: "props" },
    { label: "Как принимать", id: "dose" },
    { label: "Как разморозить", id: "thaw" },
    { label: "Вопросы", id: "faq" },
    { label: "Отзывы", id: "reviews" },
  ],
};
function CityLd({ city }: { city: City }) {
  const url = `${SITE_ORIGIN}/gorod/${citySlug(city.name)}/`;
  const places = city.reps.filter(isPlace).filter((r) => r.note || r.map);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Представители", item: `${SITE_ORIGIN}/#cities` },
          { "@type": "ListItem", position: 3, name: city.name, item: url },
        ],
      },
      ...places.map((r) => ({
        "@type": "Store",
        name: r.place || r.name,
        telephone: r.phone ? `+${r.phone}` : undefined,
        address: { "@type": "PostalAddress", addressLocality: city.name, streetAddress: r.note || r.map, addressCountry: "RU" },
        brand: { "@type": "Brand", name: "BODAI" },
      })),
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}
// 30.11: ДВ — ряды без пустых мест: не больше 5 в ряду, ряды поровну (6 → 3+3, 7 → 4+3, 9 → 5+4),
// каждый ряд на всю ширину. 1–2 карточки в ряду — горизонтальные, 3–5 — плитки с фото сверху.
function cityRows<T>(list: T[]): T[][] {
  const rows = Math.max(1, Math.ceil(list.length / 5));
  const base = Math.floor(list.length / rows);
  const extra = list.length % rows;
  const out: T[][] = [];
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const k = base + (r < extra ? 1 : 0);
    out.push(list.slice(i, i + k));
    i += k;
  }
  return out;
}
function CityRepCard({ r, k }: { r: Rep; k: number }) {
  const place = isPlace(r);
  return (
    <div className={s.cityCard} data-place={place || undefined} data-reveal style={d(k)}>
      {r.photo ? <img className={s.cityPhoto} src={src(r.photo.replace("/img/rep/", "/img/rep/lg/"))} alt={place ? r.place || r.name || "" : r.name || ""} loading="lazy" /> : place ? <PlaceIcon /> : <PersonIcon />}
      <div className={s.cityWho}>{place ? <PlaceWho r={r} btn={!!r.map} /> : <RepWho r={r} btn={!!r.map} />}</div>
      <div className={s.cityBtns}>
        {r.phone && (
          <a href={tel(r.phone)} className={s.repChip}>
            <img src={callIcon} alt="" width={24} height={24} />
            <span className={s.chipTxt}>Позвонить</span>
          </a>
        )}
        {r.map && (
          <A href={mapHref(r.map)} className={s.repChip}>
            <img src={routeIcon} alt="" width={24} height={24} />
            <span className={s.chipTxt}>Маршрут</span>
          </A>
        )}
        {r.vk && !r.phone && (
          <A href={r.vk} className={s.repChip} aria-label="ВКонтакте">
            <img src={vkIcon} alt="" width={24} height={24} />
            <span className={s.chipTxt}>ВКонтакте</span>
          </A>
        )}
      </div>
    </div>
  );
}

function CityPage({ city }: { city: City }) {
  const n = city.reps.length;
  const places = city.reps.filter(isPlace).length;
  const people = n - places;
  const who = [people ? `${people} ${pl(people, "представитель", "представителя", "представителей")}` : "", places ? `${places} ${pl(places, "магазин", "магазина", "магазинов")}` : ""].filter(Boolean).join(" и ");
  const near = nearCities(city.name);
  return (
    <>
      <CityLd city={city} />
      <nav className={s.crumbs} aria-label="Хлебные крошки">
        <a href={`${base}/`}>Главная</a>
        <span aria-hidden="true">/</span>
        <a href={`${base}/#cities`}>Представители</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{city.name}</span>
      </nav>

      {/* баннер города — как шапка окна представителей: фото травы, белый заголовок */}
      <section className={s.cityTop}>
        <img src={src("/img/reviews-bg.webp")} alt="" aria-hidden="true" />
        <div className={s.cityTopText} data-reveal>
          <h1>Сок витграсс в {city.loc}</h1>
          <p>
            {n
              ? `Свяжитесь с представителем — он подскажет стоимость и привезёт вам свежий сок ростков пшеницы. В ${city.loc} — ${who}.`
              : `Представитель в ${city.loc} скоро появится — позвоните Алине, она подскажет, как получить сок.`}
          </p>
        </div>
      </section>

      {n > 0 && (
        <section className={s.cityReps} id="reps">
          {[
            ["Представители", city.reps.filter((r) => !isPlace(r))],
            ["Магазины и офисы", city.reps.filter(isPlace)],
          ].map(([title, list]) =>
            (list as Rep[]).length ? (
              <div key={title as string} className={s.cityGroup}>
                <h2 className={s.cityGroupTitle} data-reveal>
                  {title as string} <span>{(list as Rep[]).length}</span>
                </h2>
                <div className={s.cityGrid}>
                  {cityRows(list as Rep[]).map((row, ri) => (
                    <div key={ri} className={s.cityRow} data-k={row.length}>
                      {row.map((r, k) => (
                        <CityRepCard key={k} r={r} k={k} />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </section>
      )}

      {/* о соке — блоки со страницы замороженного сока */}
      <section className={`${s.pHero} ${s.cityJuice}`} id="juice">
        <PGallery imgs={juicePage.imgs} alt={juicePage.h1} />
        <div className={s.pHeroText} data-reveal style={d(1)}>
          <h2 className={s.cityJuiceTitle}>{juicePage.h1}</h2>
          <p className={s.pLead}>{cityJuiceLead}</p>
          <ul className={s.pFacts}>
            {juicePage.facts.map(([fn, ft]) => (
              <li key={ft}>
                <b>{fn}</b>
                <span>{ft}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <WhatCenter title={juicePage.what.title} lead={juicePage.what.lead} points={juicePage.what.points} />
      <div id="props">
        <Compound alt />
      </div>
      <DoseGlasses title={juicePage.dose.title} lead={juicePage.dose.lead} items={juicePage.dose.items} />
      <ThawCard data={juicePage.thaw} />
      <div id="why">
        <Advantages />
      </div>

      {/* 30.11: небольшой блок «Стать партнёром», как под списком городов на главной */}
      <section className={s.cityPartner}>
        <div className={s.partner} data-reveal>
          <img src={src("/img/reviews-bg.webp")} alt="" aria-hidden="true" loading="lazy" />
          <p>{cities.partner}</p>
          <A href={links.partner} className={s.btnSecondary} data-label={cities.partnerCta}>
            {cities.partnerCta}
          </A>
        </div>
      </section>

      <OthersBlock title="Продукция BODAI" items={productList().filter((p) => p.page)} />

      <Faq />
      <Reviews />

      {near.length > 0 && (
        <section className={s.cityNear}>
          <h2 className={s.h2} data-reveal>
            Представители рядом
          </h2>
          <FlyReps.Provider value={true}>
            <ul data-reveal>
              {near.map((c) => (
                <li key={c.name}>
                  <a href={`${base}/gorod/${citySlug(c.name)}/`} className={s.item}>
                    <span>{c.name}</span>
                    <CityAvas city={c} />
                    <Chevron />
                  </a>
                </li>
              ))}
            </ul>
          </FlyReps.Provider>
        </section>
      )}
    </>
  );
}
export function CityPageView({ slug }: { slug: string }) {
  useReveal();
  const city = cityBySlug(slug);
  if (!city) return null;
  return (
    <OnHome.Provider value={false}>
      <PageNav.Provider value={MENU_CITY}>
        <Brand.Provider value="bodai">
          <div className={`${s.bodai} ${s.capsHead}`}>
            <Header />
            <main className={s.pMain}>
              <CityPage city={city} />
              <Contacts />
            </main>
            <Footer />
            <ToTop />
          </div>
        </Brand.Provider>
      </PageNav.Provider>
    </OnHome.Provider>
  );
}
