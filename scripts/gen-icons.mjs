// Генерирует src/components/icons.tsx: иконки Iconsax (Linear; звезда и play — Bold) из iconsax-react@0.0.8,
// тот же набор, что в Figma «Iconnsax (Copy)». Атрибуты обводки переводятся во inline-style,
// чтобы старые CSS-правила сайта (stroke-width, fill) не меняли толщину — стиль везде одинаковый.
import fs from "node:fs";
const [, , ESM, OUT] = process.argv;
function extract(n, V) {
  const t = fs.readFileSync(`${ESM}/${n}.js`, "utf8");
  const a = t.indexOf(`var ${V} = function`);
  if (a < 0) throw new Error(`${n} ${V} missing`);
  const rest = t.slice(a + 10);
  const m = rest.search(/\nvar \w+ = function/);
  const blk = m < 0 ? rest : rest.slice(0, m);
  return [...blk.matchAll(/createElement\("(\w+)", \{([^}]*)\}/g)].map(([, tag, body]) => {
    const p = Object.fromEntries([...body.matchAll(/(\w+): (?:"([^"]*)"|(color))/g)].map(([, k, v, c]) => [k, c ? "currentColor" : v]));
    return { tag, p };
  });
}
const STYLE_KEYS = { fill: "fill", stroke: "stroke", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin", strokeMiterlimit: "stroke-miterlimit", opacity: "opacity" };
function toMarkup(els) {
  return els
    .map(({ tag, p }) => {
      const style = { fill: "none" };
      const attrs = [];
      for (const [k, v] of Object.entries(p)) {
        // цвет обводки не прописываем — наследуется от <svg> (stroke из CSS сайта или currentColor)
        if (k === "stroke" && v === "currentColor") continue;
        if (STYLE_KEYS[k]) style[STYLE_KEYS[k]] = v;
        else attrs.push(`${k.replace(/[A-Z]/g, (x) => "-" + x.toLowerCase())}="${v}"`);
      }
      const st = Object.entries(style).map(([k, v]) => `${k}:${v}`).join(";");
      return `<${tag} ${attrs.join(" ")} style="${st}"/>`;
    })
    .join("");
}
// свои значки по сетке Iconsax: 24, линия 1.5, скругления
const L = "fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round";
const custom = {
  wheat: `<path d="M12 22.5V10" style="${L}"/><path d="M12 18.2c-3.3 0-5.3-2-5.3-5.3 3.3 0 5.3 2 5.3 5.3ZM12 18.2c3.3 0 5.3-2 5.3-5.3-3.3 0-5.3 2-5.3 5.3ZM12 12.9c-3.3 0-5.3-2-5.3-5.3 3.3 0 5.3 2 5.3 5.3ZM12 12.9c3.3 0 5.3-2 5.3-5.3-3.3 0-5.3 2-5.3 5.3ZM12 7.9c-1.3-1-2-2.3-2-3.7 0-1.3.7-2.4 2-3.1 1.3.7 2 1.8 2 3.1 0 1.4-.7 2.7-2 3.7Z" style="${L}"/>`,
  snow: [0, 60, 120, 180, 240, 300].map((r) => `<g transform="rotate(${r} 12 12)"><path d="M12 12V2.5" style="${L}"/><path d="m9.6 4.4 2.4 2.4 2.4-2.4" style="${L}"/></g>`).join(""),
  glass: `<path d="M5.5 3.5h13l-1.6 15.6a2 2 0 0 1-2 1.9H9.1a2 2 0 0 1-2-1.9L5.5 3.5Z" style="${L}"/><path d="M6.2 9.5c2-.9 3.9-.9 5.8 0s3.9.9 5.8 0" style="${L}"/>`,
  leaf: `<path d="M4.5 19.5C4.5 10.6 10.6 4.5 19.5 4.5c0 8.9-6.1 15-15 15Z" style="${L}"/><path d="M4.5 19.5 12.5 11.5" style="${L}"/>`,
};
const lin = {
  call: "Call", location: "Location", shop: "Shop", user: "User", search: "SearchNormal1",
  "arrow-right": "ArrowRight", "arrow-up": "ArrowUp",
  "chev-right": "ArrowRight2", "chev-left": "ArrowLeft2", "chev-down": "ArrowDown2", "chev-up": "ArrowUp2",
  add: "Add", moon: "Moon", timer: "Timer1", bag: "Bag2", drop: "Drop",
  medal: "MedalStar", "clipboard-tick": "ClipboardTick", truck: "TruckFast", "shield-tick": "ShieldTick",
  "calendar-tick": "CalendarTick", people: "Profile2User", lovely: "Lovely",
  flash: "Flash", magic: "MagicStar", woman: "Woman", activity: "Activity", tree: "Tree", apple: "Apple", cake: "Cake",
  "volume-high": "VolumeHigh", "volume-slash": "VolumeSlash",
};
const bold = { star: "Star1", play: "Play" };
const ICONS = {};
for (const [k, n] of Object.entries(lin)) ICONS[k] = toMarkup(extract(n, "Linear"));
// Bold у Iconsax — с фирменным разрезом; для рейтинга и кнопки видео нужны цельные фигуры:
// берём контур Linear (те же скругления) и заливаем
for (const [k, n] of Object.entries(bold)) {
  const d = extract(n, "Linear").find((e) => e.tag === "path").p.d;
  ICONS[k] = `<path d="${d}" style="fill:currentColor;stroke:none"/>`;
}
Object.assign(ICONS, custom);
ICONS.close = `<g transform="rotate(45 12 12)">${ICONS.add}</g>`;
ICONS["arrow-up-right"] = `<g transform="rotate(45 12 12)">${ICONS["arrow-up"]}</g>`;
const names = Object.keys(ICONS).sort();
const body = names.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(ICONS[k])},`).join("\n");
const src = `// Иконки сайта — единый стиль Iconsax (Linear, линия 1.5; звезда и play — Bold). 29.11.2026.
// Источник: Figma «Iconnsax (Copy)» = пакет iconsax-react@0.0.8 (MIT). Колос, снежинка, стакан и лист — дорисованы по его сетке.
// Файл сгенерирован скриптом (scratchpad/isx-tools/gen-icons.mjs); цвет — currentColor.
import type { CSSProperties } from "react";

export const ICONS = {
${body}
} as const;
export type IconName = keyof typeof ICONS;

export function Ico({ n, className, style, ...rest }: { n: IconName; className?: string; style?: CSSProperties } & Record<string, unknown>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true" className={className} style={style} {...rest} dangerouslySetInnerHTML={{ __html: ICONS[n] }} />;
}

// для <img src>: та же иконка картинкой нужного цвета; bg — круг-подложка (заглушки без фото)
export const icoUri = (n: IconName, color: string, bg?: string) =>
  \`data:image/svg+xml,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="\${color}" color="\${color}">\${bg ? \`<rect width="24" height="24" fill="\${bg}" stroke="none"/><g transform="translate(5 5) scale(0.583)">\` : ""}\${ICONS[n].replace(/currentColor/g, color)}\${bg ? "</g>" : ""}</svg>\`,
  )}\`;
`;
fs.writeFileSync(OUT, src);
console.log("icons:", names.length, names.join(" "));
