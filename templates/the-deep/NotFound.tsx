"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** Shown at the bottom, after a Home link. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// CSS does the diving. The script only adds a fallback for browsers without
// scroll-driven animations, and the "back to the surface" button.
function theDeep(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const up = root.querySelector(".up")!;
  const surface = () => root.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  up.addEventListener("click", surface);

  let stop = () => {};
  if (!CSS.supports("animation-timeline: scroll()")) {
    let box = root.parentElement;
    while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    const target = box ?? window;
    const el = box ?? document.documentElement;
    const update = () => {
      const p = Math.min(1, Math.max(0, el.scrollTop / (el.scrollHeight - el.clientHeight || 1)));
      root.style.setProperty("--nf-deep-p", String(p));
      root.style.setProperty("--nf-deep-m", String(Math.round(p * 404)));
    };
    target.addEventListener("scroll", update, { passive: true });
    update();
    stop = () => target.removeEventListener("scroll", update);
  }
  return () => {
    stop();
    up.removeEventListener("click", surface);
  };
}

const at = (n: number) => ({ "--at": n }) as CSSProperties;

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => theDeep(ref.current!), []);

  return (
    <div className="nf-deep" ref={ref}>
      <style>{css}</style>
      <div className="hud">
        <div className="snow" aria-hidden="true" />
        <a className="home" href={homeHref}>↑ Home</a>
        <div className="gauge" aria-hidden="true"><span className="track"><i /></span><span className="depth" /></div>
      </div>

      <header className="surface">
        <h1>{title}</h1>
        <p>The page you were looking for sank without a trace. Scroll down and we&apos;ll go after it.</p>
        <span className="hint" aria-hidden="true">↓ Dive</span>
      </header>

      <div className="thing fish" style={at(0.12)} aria-hidden="true">
        <svg viewBox="0 0 200 90">
          <defs><path id="nf-deep-fish" d="M6 0Q15-7 24 0Q15 7 6 0ZM6 0L0-5V5Z" /></defs>
          {[[20, 20], [58, 12], [94, 28], [40, 46], [80, 58], [126, 44], [150, 18], [112, 74]].map(([x, y]) => (
            <use key={`${x}-${y}`} href="#nf-deep-fish" x={x} y={y} />
          ))}
        </svg>
      </div>
      <div className="thing jelly" style={at(0.32)} aria-hidden="true">
        <svg viewBox="0 0 60 110">
          <path className="bell" d="M5 36C5 8 55 8 55 36Q42 31 30 36Q18 31 5 36Z" />
          <path className="arms" d="M14 37C10 55 20 66 13 86M25 38C22 60 31 74 25 104M36 38C40 58 30 72 36 96M47 37C51 52 42 64 48 82" />
        </svg>
      </div>
      <div className="thing whale" style={at(0.52)} aria-hidden="true">
        <svg viewBox="0 0 300 130"><path d="M8 62C8 36 42 24 92 24C152 24 202 38 238 54C254 60 266 54 280 38C286 32 294 28 299 26C292 40 290 52 294 62C296 72 292 82 299 100C286 90 272 82 260 74C248 70 240 72 228 78C182 102 100 106 50 96C24 90 8 80 8 62ZM86 88C94 106 110 120 130 122C120 106 112 96 106 88Z" /></svg>
      </div>
      <div className="thing sparks" style={at(0.76)} aria-hidden="true" />

      <div className="sink" aria-hidden="true">
        <div className="anchor">
          <svg viewBox="0 0 100 140"><circle cx="50" cy="12" r="8" /><path d="M50 20V118M30 36H70M12 92Q50 146 88 92M12 92l-4 12M12 92l12 3M88 92l4 12M88 92l-12 3" /></svg>
          <span className="tag">404</span>
        </div>
      </div>

      <section className="bottom">
        <svg className="angler" viewBox="0 0 230 150" aria-hidden="true">
          <defs><radialGradient id="nf-deep-lure"><stop offset="0" stopColor="#fff3b0" stopOpacity=".6" /><stop offset="1" stopColor="#fff3b0" stopOpacity="0" /></radialGradient></defs>
          <circle className="glow" cx="206" cy="30" r="48" />
          <path className="stalk" d="M128 46C136 4 192 0 204 26" />
          <path className="body" d="M24 86C24 34 112 26 162 60C178 70 184 86 178 98C152 128 62 136 24 86ZM26 86L2 60L8 86L2 112Z" />
          <path className="teeth" d="M150 94L156 86L161 96L166 87L171 97L176 90" />
          <circle className="eye" cx="142" cy="64" r="6" />
          <circle className="bulb" cx="206" cy="30" r="6" />
        </svg>
        <h2>404 m. You found the spot.</h2>
        <p>This is where missing pages end up. Yours isn&apos;t coming back up, but these are still afloat:</p>
        <nav className="links" aria-label="Pages that do exist">
          <a href={homeHref}>Home</a>
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
        <button className="up" type="button">Back to the surface ↑</button>
      </section>
    </div>
  );
}

const css = `
@property --nf-deep-p { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --nf-deep-m { syntax: "<integer>"; inherits: true; initial-value: 0; }
@keyframes nf-deep-dive { to { --nf-deep-p: 1; --nf-deep-m: 404; } }

.nf-deep {
  position: relative;
  height: 620vh;
  overflow: clip;
  background: color-mix(in oklab, #1a7fb5, #01040a calc(var(--nf-deep-p) * 100%));
  color: #e8f6ff;
  font: 400 1rem/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
}
/* Depth follows scroll. Browsers without scroll timelines get it from the script. */
@supports (animation-timeline: scroll()) {
  .nf-deep { animation: nf-deep-dive linear both; animation-timeline: scroll(nearest); }
}
.nf-deep *, .nf-deep *::before, .nf-deep *::after { box-sizing: border-box; }
.nf-deep a:focus-visible, .nf-deep button:focus-visible { outline: 2px solid #9fe4ff; outline-offset: 3px; }

/* Stays on screen the whole way down: home link, depth gauge, marine snow */
.nf-deep .hud { position: sticky; top: 0; z-index: 3; height: 100vh; margin-bottom: -100vh; pointer-events: none; }
.nf-deep .home {
  position: absolute;
  top: 1rem;
  left: 1rem;
  padding: .5rem .9rem;
  border: 1px solid rgba(190, 235, 255, .35);
  border-radius: 999px;
  background: rgba(0, 20, 35, .35);
  backdrop-filter: blur(6px);
  color: inherit;
  font-size: .875rem;
  font-weight: 600;
  text-decoration: none;
  pointer-events: auto;
}
.nf-deep .gauge { position: absolute; top: 50%; right: clamp(.75rem, 3vw, 2rem); display: grid; justify-items: end; gap: .6rem; transform: translateY(-50%); }
.nf-deep .track { position: relative; width: 3px; height: 34vh; border-radius: 2px; background: rgba(190, 235, 255, .2); }
.nf-deep .track i { position: absolute; left: 50%; top: calc(var(--nf-deep-p) * 100%); width: 11px; height: 11px; border-radius: 50%; background: #9fe4ff; box-shadow: 0 0 10px #9fe4ff; transform: translate(-50%, -50%); }
.nf-deep .depth { counter-reset: m var(--nf-deep-m); color: #bfeaff; font: 600 .8125rem/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
.nf-deep .depth::after { content: counter(m) " m"; }
.nf-deep .snow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(1.5px 1.5px at 12% 18%, #fff, transparent),
    radial-gradient(1px 1px at 38% 62%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 66% 34%, #fff, transparent),
    radial-gradient(1px 1px at 84% 78%, #fff, transparent),
    radial-gradient(1px 1px at 52% 8%, #fff, transparent),
    radial-gradient(1.5px 1.5px at 24% 88%, #fff, transparent);
  background-size: 280px 280px;
  opacity: calc(var(--nf-deep-p) * .5);
  animation: nf-deep-snow 40s linear infinite;
}
@keyframes nf-deep-snow { to { background-position: 0 280px; } }

/* The surface */
.nf-deep .surface { position: relative; display: grid; place-content: center; justify-items: center; height: 100vh; padding: 1.5rem; text-align: center; }
.nf-deep .surface::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(104deg, transparent 18%, rgba(255, 255, 255, .13) 22%, transparent 27% 44%, rgba(255, 255, 255, .09) 49%, transparent 54% 66%, rgba(255, 255, 255, .11) 70%, transparent 75%);
  mask-image: linear-gradient(#000, transparent 85%);
  pointer-events: none;
}
.nf-deep h1 { margin: 0; font-size: clamp(2.5rem, 8vw, 5rem); font-weight: 800; letter-spacing: -.03em; line-height: 1; text-shadow: 0 2px 30px rgba(0, 40, 70, .4); }
.nf-deep .surface p { max-width: 28rem; margin: 1rem 0 2rem; font-size: 1.125rem; }
.nf-deep .hint { font-size: .875rem; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; animation: nf-deep-bob 2.4s ease-in-out infinite; }
@keyframes nf-deep-bob { 50% { transform: translateY(8px); } }

/* Things on the way down. --at is how far down (0 to 1) they show up mid-screen. */
.nf-deep .thing { position: absolute; left: 0; right: 0; top: calc(var(--at) * (100% - 100vh) + 50vh); transform: translateY(-50%); pointer-events: none; }
.nf-deep .fish svg { width: clamp(140px, 30vmin, 280px); fill: rgba(205, 238, 255, .75); animation: nf-deep-swim 24s linear infinite; }
@keyframes nf-deep-swim { from { translate: -100% 0; } to { translate: 100vw 0; } }
.nf-deep .jelly svg { display: block; width: clamp(60px, 12vmin, 110px); margin-left: 18%; filter: drop-shadow(0 0 12px rgba(255, 140, 220, .55)); animation: nf-deep-bob 5s ease-in-out infinite; }
.nf-deep .jelly .bell { fill: rgba(255, 150, 225, .3); stroke: rgba(255, 190, 240, .85); stroke-width: 1.5; }
.nf-deep .jelly .arms { fill: none; stroke: rgba(255, 190, 240, .55); stroke-width: 1.5; stroke-linecap: round; }
.nf-deep .whale svg { display: block; width: clamp(240px, 60vmin, 560px); margin-left: auto; fill: rgba(0, 12, 24, .5); animation: nf-deep-drift 40s ease-in-out infinite alternate; }
@keyframes nf-deep-drift { from { translate: 8vw 0; } to { translate: -12vw 0; } }
.nf-deep .sparks {
  height: 40vh;
  background:
    radial-gradient(4px 4px at 20% 30%, #7ff9ff, transparent),
    radial-gradient(3px 3px at 34% 64%, #b7ff8a, transparent),
    radial-gradient(5px 5px at 58% 22%, #7ff9ff, transparent),
    radial-gradient(3px 3px at 72% 70%, #8ab8ff, transparent),
    radial-gradient(4px 4px at 86% 40%, #b7ff8a, transparent),
    radial-gradient(3px 3px at 46% 84%, #7ff9ff, transparent);
  filter: drop-shadow(0 0 6px #7ff9ff);
  animation: nf-deep-pulse 3s ease-in-out infinite alternate;
}
@keyframes nf-deep-pulse { from { opacity: .35; } to { opacity: 1; } }

/* The 404 anchor sinks alongside you and comes to rest on the sea floor. */
.nf-deep .sink { position: absolute; top: 100vh; bottom: 9vh; left: 0; right: 0; pointer-events: none; }
.nf-deep .anchor { --w: clamp(70px, 13vmin, 120px); position: sticky; top: calc(91vh - var(--w) * 1.4); width: var(--w); margin-left: 72%; }
.nf-deep .anchor::before { content: ""; position: absolute; bottom: 92%; left: 50%; width: 2px; height: 45vh; background: linear-gradient(transparent, rgba(210, 190, 150, .5)); }
.nf-deep .anchor svg { display: block; width: 100%; fill: none; stroke: #8fa5ad; stroke-width: 7; stroke-linecap: round; }
.nf-deep .tag { position: absolute; top: 30%; left: 62%; padding: .1rem .4rem; border-radius: 3px; background: #c9b78f; color: #2a2414; font: 800 clamp(.8rem, 2.4vmin, 1.1rem)/1.2 ui-monospace, "SF Mono", Menlo, Consolas, monospace; transform: rotate(8deg); }

/* The bottom */
.nf-deep .bottom { position: absolute; left: 0; right: 0; bottom: 0; display: grid; align-content: start; justify-items: center; height: 100vh; padding: 16vh 1.5rem 0; text-align: center; }
.nf-deep .bottom::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 9vh; background: radial-gradient(ellipse 70% 100% at 50% 100%, #2a2519, #0d0b07 80%); }
.nf-deep h2 { position: relative; z-index: 1; margin: 0; font-size: clamp(1.75rem, 5vw, 2.75rem); font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
.nf-deep .bottom p { position: relative; z-index: 1; max-width: 30rem; margin: .8rem 0 1.4rem; color: #9fbccc; }
.nf-deep .links { position: relative; z-index: 1; display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; max-width: 34rem; }
.nf-deep .links a, .nf-deep .up {
  padding: .55rem 1.1rem;
  border: 1px solid rgba(160, 230, 255, .45);
  border-radius: 999px;
  background: rgba(120, 200, 255, .08);
  box-shadow: 0 0 18px rgba(120, 220, 255, .15);
  color: #d4f2ff;
  font: 600 .9375rem/1.2 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-decoration: none;
  cursor: pointer;
}
.nf-deep .links a:hover, .nf-deep .up:hover { background: rgba(120, 200, 255, .18); }
.nf-deep .up { position: relative; z-index: 1; margin-top: 1.25rem; }
.nf-deep .angler { position: absolute; left: 5%; bottom: 10vh; width: clamp(150px, 30vmin, 270px); overflow: visible; }
.nf-deep .angler .body { fill: #0b1317; stroke: rgba(120, 200, 220, .28); stroke-width: 1.5; }
.nf-deep .angler .teeth { fill: none; stroke: #d5ecf2; stroke-width: 2; stroke-linejoin: round; }
.nf-deep .angler .stalk { fill: none; stroke: #23343a; stroke-width: 3; stroke-linecap: round; }
.nf-deep .angler .eye { fill: #d5ecf2; }
.nf-deep .angler .bulb { fill: #fff6c2; }
.nf-deep .angler .glow { fill: url(#nf-deep-lure); animation: nf-deep-pulse 2.2s ease-in-out infinite alternate; }

@media (max-width: 640px) {
  .nf-deep .gauge { top: 1.55rem; transform: none; }
  .nf-deep .track { display: none; }
  .nf-deep .anchor { margin-left: 64%; }
  .nf-deep .anchor::before { height: 22vh; }
  .nf-deep .angler { left: 2%; }
}
@media (prefers-reduced-motion: reduce) {
  .nf-deep .snow, .nf-deep .hint, .nf-deep .fish svg, .nf-deep .jelly svg, .nf-deep .whale svg, .nf-deep .sparks, .nf-deep .angler .glow { animation: none; }
}
`;
