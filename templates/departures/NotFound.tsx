"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** One departure per link. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];
const GATES = ["A2", "B7", "C3", "D1", "A9", "B4", "C8", "D5"];

function clock(offsetMinutes = 0) {
  const d = new Date(Date.now() + offsetMinutes * 60000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

type Cell = { el: HTMLElement; t: HTMLElement; b: HTMLElement; f: HTMLElement; k: HTMLElement; halves: HTMLElement[]; c: string; target: string; busy: boolean };

// Split-flap board: every .flaps[data-text] becomes a row of flipping cells.
function departures(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-./";
  const HALF = 34; // ms per half flap
  const timers: number[] = [];
  const groups: { el: HTMLElement; cells: Cell[] }[] = [];
  const cellOf = new Map<Element, Cell>();
  let alive = true;

  const put = (half: HTMLElement, c: string) => { half.firstChild!.textContent = c; };
  function show(cell: Cell, c: string) {
    cell.c = c;
    for (const half of cell.halves) put(half, c);
  }
  function makeCell(target: string) {
    const el = document.createElement("span");
    el.className = "flap";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="t"><i></i></span><span class="b"><i></i></span><span class="f"><i></i></span><span class="k"><i></i></span>';
    const [t, b, f, k] = el.children as unknown as HTMLElement[];
    const cell: Cell = { el, t, b, f, k, halves: [t, b, f, k], c: " ", target, busy: false };
    show(cell, " ");
    return cell;
  }

  async function flip(cell: Cell, next: string) {
    const prev = cell.c;
    put(cell.t, next);
    put(cell.f, prev);
    put(cell.k, next);
    put(cell.b, prev);
    cell.k.style.transform = "rotateX(90deg)";
    const fall = cell.f.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], { duration: HALF, easing: "ease-in", fill: "forwards" });
    await fall.finished;
    const land = cell.k.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }], { duration: HALF, easing: "ease-out" });
    await land.finished;
    cell.k.style.transform = "";
    fall.cancel();
    show(cell, next);
  }

  // Cycle through `steps` characters before landing on the target, like a real board.
  async function spin(cell: Cell, steps: number) {
    if (cell.busy || !alive) return;
    if (reduced) return show(cell, cell.target);
    cell.busy = true;
    const at = CHARS.indexOf(cell.target);
    try {
      for (let s = steps; s >= 0 && alive; s--) {
        const c = s === 0 ? cell.target
          : at >= 0 ? CHARS[(at - s + CHARS.length * 4) % CHARS.length]
          : CHARS[1 + Math.floor(Math.random() * (CHARS.length - 1))];
        if (c !== cell.c) await flip(cell, c);
      }
    } catch {
      // Unmounted mid-flip: the animation was cancelled.
    }
    cell.busy = false;
  }

  for (const el of root.querySelectorAll<HTMLElement>(".flaps")) {
    // data-offset="<minutes>" shows the current time plus that many minutes.
    const text = (el.dataset.offset ? clock(Number(el.dataset.offset)) : el.dataset.text ?? "").toUpperCase();
    const len = Number(el.dataset.len) || text.length;
    const fitted = text.length > len ? `${text.slice(0, len - 1)}…` : text.padEnd(len);
    const cells = [...fitted].map(makeCell);
    for (const cell of cells) cellOf.set(cell.el, cell);
    el.replaceChildren(...cells.map((cell) => cell.el));
    groups.push({ el, cells });
  }

  // Intro: rows settle top to bottom, characters left to right.
  root.querySelectorAll(".row").forEach((row, r) => {
    row.querySelectorAll(".flap").forEach((node, i) => {
      const cell = cellOf.get(node)!;
      const steps = cell.target === " " ? Math.floor(Math.random() * 3) : 6 + Math.floor(Math.random() * 10);
      timers.push(window.setTimeout(() => spin(cell, steps), reduced ? 0 : r * 110 + i * 24));
    });
  });
  for (const g of groups) if (!g.el.closest(".row")) g.cells.forEach((cell) => spin(cell, 8));

  // Hovering a destination flips it again.
  function reflip(e: Event) {
    const dest = groups.find((g) => g.el.classList.contains("dest") && (e.currentTarget as Element).contains(g.el));
    dest?.cells.forEach((cell, i) => timers.push(window.setTimeout(() => spin(cell, 3 + Math.floor(Math.random() * 4)), i * 18)));
  }
  const links = [...root.querySelectorAll("a.row")];
  if (!reduced) for (const a of links) { a.addEventListener("pointerenter", reflip); a.addEventListener("focus", reflip); }

  return () => {
    alive = false;
    timers.forEach(clearTimeout);
    for (const a of links) { a.removeEventListener("pointerenter", reflip); a.removeEventListener("focus", reflip); }
    for (const g of groups) g.el.replaceChildren();
  };
}

const subscribe = () => () => {};
function currentPath() {
  try { return decodeURI(window.location.pathname); } catch { return window.location.pathname; }
}

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const path = useSyncExternalStore(subscribe, currentPath, () => "Your page");
  const ref = useRef<HTMLDivElement>(null);
  // Rebuild the board when its text changes.
  useEffect(() => departures(ref.current!), [path, links]);

  return (
    <div className="nf-departures" ref={ref}>
      <style>{css}</style>
      <div className="wrap">
        <div className="intro">
          <div>
            <h1>{title}</h1>
            <p>The page at <code>{path}</code> has been cancelled. Choose another destination, or head back to the main hall.</p>
          </div>
          <a className="home" href={homeHref}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            Back to home
          </a>
        </div>

        <section className="board" aria-label="Departures">
          <div className="head">
            <span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" /></svg>Departures</span>
            <span className="flaps clock" data-offset="0" data-text="--:--" />
          </div>
          <div className="table">
            <div className="cols" aria-hidden="true"><span className="time">Time</span><span>Destination</span><span className="gate">Gate</span><span>Remarks</span></div>
            <div className="row cancelled">
              <span className="flaps time" data-offset="0" data-len="5" data-text="--:--" />
              <span className="flaps dest" data-text={path} data-len="14" />
              <span className="flaps gate" data-text="404" data-len="3" />
              <span className="flaps rem" data-text="Cancelled" data-len="9" />
            </div>
            {links.map((link, i) => {
              const gate = GATES[i % GATES.length];
              const remark = i === 0 ? "Boarding" : "On time";
              return (
                <a key={link.href} className="row" href={link.href} aria-label={`${link.label}, gate ${gate}, ${remark.toLowerCase()}`}>
                  <span className="flaps time" data-offset={12 + i * 9} data-len="5" data-text="--:--" />
                  <span className="flaps dest" data-text={link.label} data-len="14" />
                  <span className="flaps gate" data-text={gate} data-len="3" />
                  <span className={`flaps rem ${i === 0 ? "boarding" : "ok"}`} data-text={remark} data-len="9" />
                </a>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

const css = `
.nf-departures {
  --cw: clamp(10px, 1.6vw, 21px);
  --ch: calc(var(--cw) * 1.5);
  --amber: #ffc24b;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1rem, 4vw, 3rem) clamp(.75rem, 3vw, 2rem);
  background: radial-gradient(ellipse at 50% -20%, #2b3039 0%, #0b0d10 62%);
  color: #ebe7de;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}
.nf-departures *, .nf-departures *::before, .nf-departures *::after { box-sizing: border-box; }
.nf-departures .wrap { width: min-content; max-width: 100%; } /* as wide as the board */

.nf-departures .intro { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 1rem 2rem; margin-bottom: 1.5rem; }
.nf-departures h1 { margin: 0; font-size: clamp(1.75rem, 4vw, 2.5rem); font-weight: 700; letter-spacing: -.02em; line-height: 1.1; }
.nf-departures .intro p { max-width: 34rem; margin: .5rem 0 0; color: #9c9a93; }
.nf-departures .intro code { color: #ebe7de; font: 500 .9em ui-monospace, "SF Mono", Menlo, Consolas, monospace; word-break: break-all; }
.nf-departures .home {
  display: inline-flex;
  align-items: center;
  gap: .6rem;
  padding: .7rem 1rem;
  border-radius: 6px;
  background: var(--amber);
  color: #14120d;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  transition: transform .15s;
}
.nf-departures .home:hover { transform: translateY(-2px); }
.nf-departures .home:focus-visible, .nf-departures .row:focus-visible { outline: 2px solid var(--amber); outline-offset: 3px; }
.nf-departures .home svg { width: 1.1em; height: 1.1em; }

.nf-departures .board {
  padding: .9rem clamp(.5rem, 1.5vw, 1rem) .6rem;
  border: 1px solid #23262c;
  border-radius: 14px;
  background: #07080a;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .05), 0 40px 90px -30px #000;
}
.nf-departures .head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 .35rem .7rem;
  color: var(--amber);
  font: 700 .8125rem/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  letter-spacing: .22em;
}
.nf-departures .head span { display: inline-flex; align-items: center; gap: .6rem; }
.nf-departures .head svg { width: 1.25rem; height: 1.25rem; }
.nf-departures .head .flaps { --cw: 13px; --ch: 19px; }
/* One grid for the whole board; header and rows share its columns. */
.nf-departures .table {
  display: grid;
  grid-template-columns: repeat(4, auto);
  column-gap: clamp(.6rem, 1.6vw, 1.25rem);
}
.nf-departures #rows { display: contents; }
.nf-departures .cols, .nf-departures .row {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: center;
  padding: .4rem .35rem;
}
.nf-departures .cols {
  border-block: 1px solid #1d2025;
  color: #74726c;
  font: 600 .625rem/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  letter-spacing: .18em;
}
.nf-departures .row { border-radius: 6px; color: inherit; text-decoration: none; }
.nf-departures a.row:hover { background: rgba(255, 255, 255, .04); }
.nf-departures .row + .row { border-top: 1px solid #121418; }

.nf-departures .flaps { display: flex; gap: 2px; min-height: var(--ch); }
.nf-departures .flaps:empty::before { /* without JS: plain text */
  content: attr(data-text);
  white-space: nowrap;
  font: 700 calc(var(--ch) * .68)/var(--ch) ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  text-transform: uppercase;
}
.nf-departures .ok { color: #7fdc8f; }
.nf-departures .boarding { color: var(--amber); }
.nf-departures .cancelled { color: #ff6b5e; }
.nf-departures .cancelled .rem { animation: nf-departures-blink 1.4s steps(1) infinite; }
@keyframes nf-departures-blink { 50% { opacity: .25; } }

.nf-departures .flap {
  position: relative;
  width: var(--cw);
  height: var(--ch);
  perspective: 260px;
  font: 700 calc(var(--ch) * .68)/var(--ch) ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  text-align: center;
}
.nf-departures .flap > span {
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  overflow: hidden;
  background: linear-gradient(#202329, #17191d);
  backface-visibility: hidden;
}
.nf-departures .flap > span > i { display: block; height: var(--ch); font-style: normal; }
.nf-departures .flap .t, .nf-departures .flap .f { top: 0; border-radius: 2px 2px 0 0; transform-origin: 50% 100%; }
.nf-departures .flap .b, .nf-departures .flap .k { bottom: 0; border-radius: 0 0 2px 2px; transform-origin: 50% 0; background: linear-gradient(#1a1c20, #131518); }
.nf-departures .flap .b > i, .nf-departures .flap .k > i { transform: translateY(-50%); }
.nf-departures .flap .f, .nf-departures .flap .k { z-index: 1; }
.nf-departures .flap::after { content: ""; position: absolute; z-index: 2; left: 0; right: 0; top: calc(50% - .5px); height: 1px; background: #000; }

@media (max-width: 640px) {
  .nf-departures { --cw: 10.5px; }
  .nf-departures .time, .nf-departures .gate { display: none; }
  .nf-departures .table { grid-template-columns: repeat(2, auto); }
}
@media (prefers-reduced-motion: reduce) {
  .nf-departures .cancelled .rem { animation: none; }
  .nf-departures .home { transition: none; }
}
`;
