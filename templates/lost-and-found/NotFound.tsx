"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** One item per link; its label goes on the luggage tag. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// One drawing per link, in this order (it repeats after six).
const ITEMS: Record<string, string> = {
  umbrella: '<path d="M50 6 64 58Q50 66 36 58Z" fill="#2f6db3"/><path d="M50 6 56 60M50 6 44 60" stroke="#1d4f87" stroke-width="2" fill="none"/><path d="M50 62V84Q50 94 40 94Q31 94 31 85" fill="none" stroke="#5b3a1e" stroke-width="5" stroke-linecap="round"/><rect x="41" y="36" width="18" height="5" rx="2" fill="#f2c14e" transform="rotate(-4 50 38)"/>',
  mitten: '<path d="M33 60Q15 60 16 46Q18 35 30 40Z" fill="#c23a35"/><path d="M30 82V42Q30 16 53 16Q76 16 76 42V82Z" fill="#d6453f"/><path d="M38 48L46 54L54 48L62 54L70 48" fill="none" stroke="#f3e6cf" stroke-width="3" stroke-linejoin="round"/><path d="M28 78H78V94H28Z" fill="#f3e6cf"/><path d="M32 83H74M32 89H74" stroke="#d6453f" stroke-width="2"/>',
  keys: '<circle cx="38" cy="34" r="17" fill="none" stroke="#b8bcc2" stroke-width="5"/><path d="M48 46 70 82M62 70l7-4M67 78l6-4" stroke="#d9b44a" stroke-width="8" stroke-linecap="round"/><path d="M30 50 24 88M24 76h-7M23 84h-6" stroke="#9aa3ad" stroke-width="7" stroke-linecap="round"/><circle cx="70" cy="82" r="3" fill="#8a6a1c"/>',
  duck: '<ellipse cx="50" cy="66" rx="34" ry="22" fill="#f7cf3d"/><circle cx="62" cy="38" r="17" fill="#f7cf3d"/><path d="M76 38Q92 38 90 45Q84 48 74 44Z" fill="#f08a24"/><circle cx="66" cy="34" r="3" fill="#2b2117"/><path d="M26 60Q40 52 52 62" fill="none" stroke="#e2b21f" stroke-width="4" stroke-linecap="round"/>',
  scarf: '<path d="M18 22Q50 8 82 22L78 40Q50 28 22 40Z" fill="#3f8f6b"/><path d="M58 32 66 88H50L46 34Z" fill="#3f8f6b"/><path d="M47 44H61M48 56H63M49 68H64M50 80H65" stroke="#f2e3c4" stroke-width="4"/><path d="M52 88V97M56 88V97M60 88V97M64 88V97" stroke="#3f8f6b" stroke-width="2.5"/>',
  glasses: '<path d="M10 40H90" stroke="#2b2117" stroke-width="4"/><rect x="12" y="38" width="32" height="24" rx="11" fill="#2b2117"/><rect x="56" y="38" width="32" height="24" rx="11" fill="#2b2117"/><path d="M18 44Q24 41 30 44M62 44Q68 41 74 44" stroke="#6d8fa8" stroke-width="3" fill="none" stroke-linecap="round"/>',
};
const KINDS = Object.keys(ITEMS);

// Items sit in the box with their tops (and tags) showing. Drag one out and it
// stays where you drop it; tap it to lift it out, drop it over the box to put it back.
function lostAndFound(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.querySelector(".path")!.textContent = location.pathname;
  const scene = root.querySelector<HTMLElement>(".scene")!;
  const box = root.querySelector<HTMLElement>(".box")!;
  const button = root.querySelector<HTMLButtonElement>(".rummage")!;
  const items = [...root.querySelectorAll<HTMLElement>(".item")].map((el, i) => ({ el, i, x: 0, y: 0, r: 0, out: false, moved: false }));
  type Item = (typeof items)[number];
  const n = items.length;
  let W = 0, H = 0, bx = 0, by = 0, bw = 0, bh = 0, size = 0;
  let drag: { it: Item; sx: number; sy: number; x0: number; y0: number; moved: boolean } | null = null;
  let frame = 0;

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const noise = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };

  function place(it: Item) {
    it.el.style.transform = `translate(${it.x}px, ${it.y}px) rotate(${it.r}deg)`;
    it.el.classList.toggle("out", it.out);
  }

  // Resting spot: a row above the box when out, half-sunk inside it when in.
  function rest(it: Item) {
    it.moved = false;
    if (it.out) {
      it.x = ((W - size) * (it.i + .5)) / n;
      it.y = H * .03 + (it.i % 2) * H * .13;
      it.r = (noise(it.i, 1) - .5) * 24;
    } else {
      const t = n === 1 ? .5 : it.i / (n - 1);
      it.x = bx + (bw - size) * (.08 + t * .84);
      it.y = by - size * (.6 + noise(it.i, 2) * .12);
      it.r = (noise(it.i, 3) - .5) * 50;
    }
    place(it);
  }

  function layout() {
    const s = scene.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    W = s.width;
    H = s.height;
    bx = b.left - s.left;
    by = b.top - s.top;
    bw = b.width;
    bh = b.height;
    size = items[0] ? items[0].el.offsetWidth : 0;
    for (const it of items) {
      if (!it.moved) rest(it);
      else {
        it.x = clamp(it.x, -size * .2, W - size * .8);
        it.y = clamp(it.y, -size * .2, H - size * .8);
        place(it);
      }
    }
  }

  const label = () => { button.textContent = items.some((it) => !it.out) ? "Tip it all out" : "Pack it all up"; };

  function tip() {
    const out = items.some((it) => !it.out);
    items.forEach((it) => {
      it.el.style.transitionDelay = reduced ? "" : `${it.i * 70}ms`;
      it.out = out;
      rest(it);
    });
    setTimeout(() => items.forEach((it) => (it.el.style.transitionDelay = "")), 900);
    label();
  }

  function down(e: PointerEvent) {
    if (e.button !== 0 || (e.target as Element).closest("a")) return;
    const it = items.find((t) => t.el === e.currentTarget);
    if (!it) return;
    drag = { it, sx: e.clientX, sy: e.clientY, x0: it.x, y0: it.y, moved: false };
    it.el.setPointerCapture(e.pointerId);
    it.el.classList.add("held");
  }

  function move(e: PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    const it = drag.it;
    it.out = it.moved = true;
    it.x = clamp(drag.x0 + dx, -size * .2, W - size * .8);
    it.y = clamp(drag.y0 + dy, -size * .2, H - size * .8);
    place(it);
  }

  function up() {
    if (!drag) return;
    const { it, moved } = drag;
    drag = null;
    it.el.classList.remove("held");
    if (!moved) it.out = !it.out; // a tap lifts it out, or drops it back
    else {
      const cx = it.x + size / 2;
      const cy = it.y + size / 2;
      if (cx > bx && cx < bx + bw && cy > by - size * .25 && cy < by + bh) it.out = false; // dropped into the box
    }
    if (!moved || !it.out) rest(it);
    label();
  }

  // Tabbing to a tag lifts its item out so you can see it.
  function focus(e: FocusEvent) {
    const it = items.find((t) => t.el.contains(e.target as Node));
    if (it && !it.out) {
      it.out = true;
      rest(it);
      label();
    }
  }

  layout();
  frame = requestAnimationFrame(() => root.classList.add("ready"));
  const ro = new ResizeObserver(layout);
  ro.observe(scene);
  button.addEventListener("click", tip);
  scene.addEventListener("focusin", focus);
  items.forEach(({ el }) => {
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  });
  return () => {
    cancelAnimationFrame(frame);
    ro.disconnect();
    button.removeEventListener("click", tip);
    scene.removeEventListener("focusin", focus);
    items.forEach(({ el }) => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    });
  };
}

export default function NotFound({ homeHref = "/", title = "Not in the box.", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => lostAndFound(ref.current!), [homeHref, links]);

  return (
    <div className="nf-box" ref={ref}>
      <style>{css}</style>
      <main className="wrap">
        <h1>{title}</h1>
        <p className="lede">We checked lost property for <code className="path">/</code>. Lots of things turned up, but not your page. Every tag leads somewhere real.</p>
        <div className="scene">
          <div className="back" aria-hidden="true" />
          {links.map((l, i) => (
            <div className="item" key={`${i}-${l.href}`}>
              <svg viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ITEMS[KINDS[i % KINDS.length]] }} />
              <a className="tag" href={l.href} draggable={false}>{l.label}</a>
            </div>
          ))}
          <div className="box">
            <span className="flap l" aria-hidden="true" />
            <span className="flap r" aria-hidden="true" />
            <p className="label" aria-hidden="true">Lost &amp; Found</p>
            <p className="slip">Your page isn&apos;t in here. <a className="home" href={homeHref}>Go home</a></p>
          </div>
        </div>
        <button className="rummage" type="button">Tip it all out</button>
        <p className="hint">Drag things out of the box, or drop them back in.</p>
      </main>
    </div>
  );
}

const css = `
.nf-box {
  --cream: #f4ead8;
  --item: clamp(4.75rem, 17vw, 7rem);
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1.5rem, 5vw, 3rem) clamp(.75rem, 3vw, 2rem);
  background:
    linear-gradient(180deg, transparent 0 78%, rgba(0, 0, 0, .18) 78% 78.4%, transparent 78.4%),
    repeating-linear-gradient(90deg, rgba(255, 255, 255, .025) 0 2px, transparent 2px 46px),
    radial-gradient(ellipse at 50% 10%, #3f5d5b, #24363a 75%);
  color: var(--cream);
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-align: center;
  box-sizing: border-box;
  overflow: hidden;
}
.nf-box *, .nf-box *::before, .nf-box *::after { box-sizing: border-box; }
.nf-box .wrap { width: min(100%, 42rem); }
.nf-box h1 { margin: 0; font: 700 clamp(2rem, 7vw, 3.25rem)/1.05 Georgia, "Iowan Old Style", serif; letter-spacing: -.01em; }
.nf-box .lede { max-width: 30rem; margin: .7rem auto 0; color: #c9d3cf; text-wrap: pretty; }
.nf-box code { padding: .05em .3em; border-radius: 4px; background: rgba(0, 0, 0, .25); font: .9em ui-monospace, "SF Mono", Menlo, Consolas, monospace; overflow-wrap: anywhere; }

/* The scene: a counter, a box, and the things inside it */
.nf-box .scene { position: relative; height: clamp(20rem, 70vw, 26rem); margin-top: 1rem; }
.nf-box .scene::before {
  content: "";
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: 0;
  height: 11%;
  border-radius: 4px;
  background:
    repeating-linear-gradient(92deg, rgba(0, 0, 0, .07) 0 1px, transparent 1px 13px),
    linear-gradient(180deg, #b07a46, #7d5129);
  box-shadow: inset 0 3px 0 rgba(255, 255, 255, .18), 0 18px 30px -12px rgba(0, 0, 0, .6);
}
.nf-box .back, .nf-box .box {
  position: absolute;
  left: 50%;
  bottom: 10%;
  width: min(72%, 22rem);
  aspect-ratio: 1.8;
}
.nf-box .back { z-index: 0; transform: translate(-50%, -14%); border-radius: 3px; background: linear-gradient(180deg, #6e4a26, #8c6237 40%); }
.nf-box .box {
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .5rem;
  transform: translateX(-50%);
  border-radius: 3px;
  background:
    linear-gradient(90deg, transparent 47%, rgba(255, 255, 255, .18) 47% 53%, transparent 53%) 0 0 / 100% 22% no-repeat,
    repeating-linear-gradient(90deg, rgba(0, 0, 0, .025) 0 2px, transparent 2px 5px),
    linear-gradient(180deg, #d4a26b, #b98450);
  box-shadow: inset 0 2px 0 rgba(255, 255, 255, .25), inset 0 -8px 16px rgba(0, 0, 0, .15), 0 10px 20px -10px rgba(0, 0, 0, .5);
  color: #3b2510;
}
.nf-box .flap { position: absolute; top: 0; width: 34%; height: 30%; background: linear-gradient(180deg, #c7955f, #a87442); }
.nf-box .flap.l { right: 100%; transform-origin: 100% 0; transform: skewY(-28deg) rotate(-8deg); border-radius: 3px 0 0 3px; }
.nf-box .flap.r { left: 100%; transform-origin: 0 0; transform: skewY(28deg) rotate(8deg); border-radius: 0 3px 3px 0; }
.nf-box .label { margin: 0; font: 800 clamp(.95rem, 3.4vw, 1.4rem)/1 "Arial Black", Impact, system-ui, sans-serif; letter-spacing: .16em; text-transform: uppercase; opacity: .82; }
.nf-box .slip {
  max-width: 88%;
  margin: 0;
  padding: .45rem .7rem;
  background: #fbf6ea;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .25);
  color: #2b2117;
  font-size: clamp(.75rem, 2.4vw, .875rem);
  line-height: 1.35;
  transform: rotate(-1.5deg);
}
.nf-box .slip a { color: #a4321c; font-weight: 700; text-decoration: underline; text-underline-offset: 2px; }

/* Items: drawn in SVG, each with a luggage tag that is a real link */
.nf-box .item {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  width: var(--item);
  height: var(--item);
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.nf-box.ready .item { transition: transform .55s cubic-bezier(.3, 1.3, .5, 1); }
.nf-box .item.out { z-index: 3; }
.nf-box .item.held { z-index: 4; cursor: grabbing; transition: none; }
.nf-box .item svg { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 6px 6px rgba(0, 0, 0, .35)); }
.nf-box .tag {
  position: absolute;
  top: 2%;
  left: 62%;
  padding: .2rem .45rem .2rem .9rem;
  border-radius: 2px 6px 6px 2px;
  background: radial-gradient(circle at .42rem 50%, #3b4b4a .16rem, transparent .2rem), #f1dfb4;
  box-shadow: 0 2px 3px rgba(0, 0, 0, .3);
  color: #3b2510;
  font: 700 .75rem/1.3 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-decoration: none;
  white-space: nowrap;
  transform: rotate(14deg);
  transform-origin: 0 50%;
}
.nf-box .tag::before { content: ""; position: absolute; top: 50%; right: 100%; width: .8rem; border-top: 1.5px solid #e8e1cf; transform: rotate(-25deg); transform-origin: 100% 0; }
.nf-box .tag:hover { background-color: #fff1c9; }
.nf-box .tag:focus-visible, .nf-box a:focus-visible, .nf-box button:focus-visible { outline: 2px solid #ffd27a; outline-offset: 3px; }

.nf-box .rummage {
  margin-top: 1.25rem;
  padding: .7rem 1.3rem;
  border: 1.5px solid rgba(244, 234, 216, .5);
  border-radius: 999px;
  background: transparent;
  color: var(--cream);
  font: 600 .9375rem/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  cursor: pointer;
}
.nf-box .rummage:hover { background: rgba(244, 234, 216, .1); }
.nf-box .hint { margin: .75rem 0 0; color: #9fb0ab; font-size: .8125rem; }
@media (prefers-reduced-motion: reduce) {
  .nf-box.ready .item { transition: none; }
}`;
