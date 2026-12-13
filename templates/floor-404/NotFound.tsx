"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** One floor button per link; the Lobby button goes to homeHref. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// Pressing a floor lights the button, shuts the doors and counts down
// before following the link. Modified clicks (new tab etc.) go straight through.
function floor404(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const indicator = root.querySelector(".indicator")!;
  const display = root.querySelector(".floor")!;
  const buttons = [...root.querySelectorAll<HTMLAnchorElement>(".btn")];
  let going: HTMLAnchorElement | null = null;
  let timer = 0;
  let frame = 0;

  function reset() {
    going = null;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    root.classList.remove("shut");
    indicator.classList.remove("moving");
    display.textContent = "404";
    buttons.forEach((b) => b.classList.remove("lit"));
  }

  function press(e: MouseEvent) {
    const a = e.currentTarget as HTMLAnchorElement;
    if (going === a) return; // our own replayed click: let the browser follow it
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (going) return;
    going = a;
    a.classList.add("lit");
    if (reduced) return a.click();

    root.classList.add("shut");
    indicator.classList.add("moving");
    const to = Number(a.dataset.floor);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1300);
      const n = Math.round(404 + (to - 404) * (1 - (1 - t) ** 3));
      display.textContent = n === 0 ? "L" : String(n);
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        indicator.classList.remove("moving");
        timer = window.setTimeout(() => a.click(), 350); // ding
      }
    };
    frame = requestAnimationFrame(tick);
  }

  // Coming back with the browser's back button restores a frozen page: reopen it.
  const onShow = (e: PageTransitionEvent) => e.persisted && reset();
  buttons.forEach((b) => b.addEventListener("click", press));
  addEventListener("pageshow", onShow);
  return () => {
    reset();
    buttons.forEach((b) => b.removeEventListener("click", press));
    removeEventListener("pageshow", onShow);
  };
}

export default function NotFound({ homeHref = "/", title = "This floor is not in service", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => floor404(ref.current!), [homeHref, links]);

  return (
    <div className="nf-floor" ref={ref}>
      <style>{css}</style>
      <div className="car">
        <div className="indicator" aria-hidden="true"><span className="arrow">▼</span><span className="floor">404</span></div>
        <div className="doorway">
          <div className="void">
            <span className="bulb" aria-hidden="true" />
            <h1>{title}</h1>
            <p>The page you pressed for isn&apos;t on floor 404. Pick another floor, or head back to the lobby.</p>
            <a className="stairs" href={homeHref}>Take the stairs home</a>
            <span className="barrier" aria-hidden="true" />
          </div>
          <span className="door l" aria-hidden="true" />
          <span className="door r" aria-hidden="true" />
        </div>
        <nav className="panel" aria-label="Floors">
          <p className="plaque">Capacity: 1 lost visitor</p>
          {links.map((link, i) => ({ link, floor: i + 1 })).reverse().map(({ link, floor }) => (
            <a key={link.href} className="btn" data-floor={floor} href={link.href}>
              <span className="key">{floor}</span><span className="lbl">{link.label}</span>
            </a>
          ))}
          <a className="btn" data-floor="0" href={homeHref}><span className="key">L</span><span className="lbl">Lobby</span></a>
        </nav>
      </div>
    </div>
  );
}

const css = `
.nf-floor {
  --amber: #ffb547;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1rem, 4vw, 3rem);
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, .025) 0 1px, transparent 1px 3px),
    linear-gradient(180deg, #45484d, #26282c);
  color: #e9e6df;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
  overflow: hidden;
}
.nf-floor *, .nf-floor *::before, .nf-floor *::after { box-sizing: border-box; }
.nf-floor .car { display: grid; grid-template-columns: auto auto; align-items: center; gap: clamp(1.5rem, 4vw, 3.5rem); }

/* Floor indicator above the doors */
.nf-floor .indicator {
  grid-column: 1;
  justify-self: center;
  display: flex;
  align-items: center;
  gap: .6rem;
  margin-bottom: -1.75rem;
  padding: .35rem 1rem;
  border: 3px solid #1b1c1e;
  border-radius: 6px;
  background: #0a0a0b;
  box-shadow: inset 0 0 12px #000, 0 1px 0 rgba(255, 255, 255, .15);
  color: var(--amber);
  font: 700 clamp(1.75rem, 4vw, 2.5rem)/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  letter-spacing: .12em;
  text-shadow: 0 0 8px rgba(255, 181, 71, .7);
}
.nf-floor .indicator { position: relative; z-index: 2; }
.nf-floor .arrow { font-size: .6em; opacity: .25; }
.nf-floor .moving .arrow { opacity: 1; }

/* The doorway: what lies behind the doors, and the doors themselves */
.nf-floor .doorway {
  position: relative;
  grid-column: 1;
  width: min(80vw, 27rem);
  aspect-ratio: 3 / 4;
  border: 16px solid #9a9ea4;
  border-bottom-width: 10px;
  border-radius: 4px 4px 0 0;
  overflow: hidden;
  box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .35), 0 30px 60px -20px rgba(0, 0, 0, .6);
}
.nf-floor .void {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  text-align: center;
  background:
    radial-gradient(ellipse 60% 40% at 50% 0%, rgba(255, 236, 190, .22), transparent 70%),
    linear-gradient(180deg, #34322e 0 72%, #1d1c1a 72%);
}
.nf-floor .bulb { position: absolute; top: 0; left: 50%; width: 2px; height: 14%; background: #111; }
.nf-floor .bulb::after { content: ""; position: absolute; bottom: -10px; left: -7px; width: 16px; height: 16px; border-radius: 50%; background: #fff3cf; box-shadow: 0 0 30px 8px rgba(255, 230, 160, .45); }
.nf-floor h1 { margin: 0; font-size: clamp(1.4rem, 3.6vw, 2rem); font-weight: 700; line-height: 1.15; letter-spacing: -.01em; text-wrap: balance; }
.nf-floor .void p { max-width: 20rem; margin: .6rem 0 1.25rem; color: #b9b4aa; font-size: .95rem; }
.nf-floor .stairs { color: var(--amber); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.nf-floor .stairs:focus-visible, .nf-floor .btn:focus-visible { outline: 2px solid var(--amber); outline-offset: 4px; }
.nf-floor .barrier {
  position: absolute;
  left: 12%;
  right: 12%;
  bottom: 14%;
  height: 11%;
  border-top: 14px solid transparent;
  border-image: repeating-linear-gradient(-45deg, #f2b705 0 12px, #151515 12px 24px) 14;
  background: linear-gradient(90deg, transparent 6%, #111 6% 9%, transparent 9% 91%, #111 91% 94%, transparent 94%);
}
.nf-floor .door {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 1;
  width: 50%;
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, .06) 0 1px, rgba(0, 0, 0, .04) 1px 2px, transparent 2px 4px),
    linear-gradient(90deg, #868a90, #c3c6cb 45%, #9b9fa5);
  transition: transform .55s cubic-bezier(.65, 0, .35, 1);
}
.nf-floor .door.l { left: 0; transform: translateX(-100%); box-shadow: inset -2px 0 0 rgba(0, 0, 0, .35); animation: nf-floor-open-l .9s .35s cubic-bezier(.65, 0, .35, 1) backwards; }
.nf-floor .door.r { right: 0; transform: translateX(100%); box-shadow: inset 2px 0 0 rgba(255, 255, 255, .35); animation: nf-floor-open-r .9s .35s cubic-bezier(.65, 0, .35, 1) backwards; }
.nf-floor.shut .door { transform: none; }
@keyframes nf-floor-open-l { from { transform: none; } to { transform: translateX(-100%); } }
@keyframes nf-floor-open-r { from { transform: none; } to { transform: translateX(100%); } }

/* Button panel */
.nf-floor .panel {
  grid-column: 2;
  grid-row: 1 / span 2;
  display: flex;
  flex-direction: column;
  gap: .9rem;
  padding: 1.5rem 1.25rem;
  border-radius: 10px;
  background:
    repeating-linear-gradient(90deg, rgba(255, 255, 255, .05) 0 1px, transparent 1px 3px),
    linear-gradient(160deg, #a7abb1, #7d8187);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .4), 0 20px 40px -18px rgba(0, 0, 0, .7);
}
.nf-floor .plaque { margin: 0 0 .3rem; padding: .45rem .6rem; border-radius: 3px; background: #1b1c1e; color: #c9c5bb; font: 600 .625rem/1.4 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .12em; text-align: center; text-transform: uppercase; }
.nf-floor .btn { display: flex; align-items: center; gap: .85rem; color: #1d1e20; text-decoration: none; }
.nf-floor .key {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.9rem;
  height: 2.9rem;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #e9ebee, #9da1a7 70%);
  box-shadow: 0 0 0 3px #6c7076, 0 0 0 5px #c5c8cc, 0 3px 6px rgba(0, 0, 0, .35);
  color: #2b2c2f;
  font: 700 1rem/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  transition: box-shadow .2s, color .2s, transform .1s;
}
.nf-floor .btn:hover .key { box-shadow: 0 0 0 3px #6c7076, 0 0 0 5px #e4e6e9, 0 3px 8px rgba(0, 0, 0, .4); }
.nf-floor .btn:active .key { transform: scale(.95); }
.nf-floor .lit .key { box-shadow: 0 0 0 3px var(--amber), 0 0 0 5px #c5c8cc, 0 0 18px 3px rgba(255, 181, 71, .7); color: #b86a00; }
.nf-floor .lbl { font-size: .8125rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }

@media (max-width: 640px) {
  .nf-floor .car { grid-template-columns: 1fr; gap: 1.25rem; }
  .nf-floor .doorway { width: 100%; aspect-ratio: 4 / 5; }
  .nf-floor .panel { grid-column: 1; grid-row: auto; flex-flow: row wrap; justify-content: center; padding: 1rem; }
  .nf-floor .plaque { flex-basis: 100%; }
  .nf-floor .btn { flex-direction: column; gap: .45rem; }
  .nf-floor .lbl { font-size: .6875rem; }
}
@media (prefers-reduced-motion: reduce) {
  .nf-floor .door.l, .nf-floor .door.r { animation: none; transition: none; }
  .nf-floor .key { transition: none; }
}
`;
