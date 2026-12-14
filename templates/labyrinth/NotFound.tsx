"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// Builds a 12×8 maze seeded from the URL path (same path, same maze), draws it in
// box-drawing characters, and lets you walk @ to ⌂. Keys step one cell; swipes and
// the pad slide along a corridor to the next junction. Reaching ⌂ follows the Home link.
function labyrinth(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COLS = 12;
  const ROWS = 8;
  const card = root.querySelector<HTMLElement>(".card")!;
  const pre = root.querySelector<HTMLElement>(".maze")!;
  const status = root.querySelector<HTMLElement>(".status")!;
  const home = root.querySelector<HTMLAnchorElement>(".home")!;
  const again = root.querySelector<HTMLButtonElement>(".again")!;
  const pad = [...root.querySelectorAll<HTMLButtonElement>(".pad button")];
  const path = location.pathname;
  root.querySelector(".path")!.textContent = path;

  // FNV-1a hash of the path, then mulberry32.
  let seed = 2166136261;
  for (const ch of path) seed = Math.imul(seed ^ ch.codePointAt(0)!, 16777619);
  const rand = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Carve with a depth-first backtracker. east/south[r][c]: is there a wall on that side of the cell?
  const grid = <T,>(v: T) => Array.from({ length: ROWS }, () => Array(COLS).fill(v));
  const east = grid(true);
  const south = grid(true);
  const seen = grid(false);
  const stack: [number, number][] = [[0, 0]];
  seen[0][0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const next = ([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]] as [number, number][]).filter(([y, x]) => y >= 0 && y < ROWS && x >= 0 && x < COLS && !seen[y][x]);
    if (!next.length) {
      stack.pop();
      continue;
    }
    const [y, x] = next[Math.floor(rand() * next.length)];
    if (y !== r) south[Math.min(y, r)][c] = false;
    else east[r][Math.min(x, c)] = false;
    seen[y][x] = true;
    stack.push([y, x]);
  }

  // Walls between cells, including the border (open at the entrance and the exit).
  const top = (r: number, c: number) => r === 0 || r === ROWS || south[r - 1][c]; // above cell (r, c)
  const left = (r: number, c: number): boolean => (c === 0 ? r !== 0 : c === COLS ? r !== ROWS - 1 : east[r][c - 1]); // left of cell (r, c)
  const GLYPH = " ─│┐──┌┬│┘│┤└┴├┼"; // indexed by up·8 + right·4 + down·2 + left
  const corner = (r: number, c: number) =>
    GLYPH[(r > 0 && left(r - 1, c) ? 8 : 0) + (c < COLS && top(r, c) ? 4 : 0) + (r < ROWS && left(r, c) ? 2 : 0) + (c > 0 && top(r, c - 1) ? 1 : 0)];
  const SCRAMBLE = "╱╲░▒┼╳─│";

  let pr = 0, pc = 0, moves = 0, won = false;
  let trail = new Set(["0,0"]);
  let frame = 0, timer = 0, slide = 0;

  function draw(reveal = Infinity) {
    let out = "";
    for (let r = 0; r <= ROWS; r++) {
      let line = "";
      for (let c = 0; c <= COLS; c++) line += corner(r, c) + (c < COLS ? (top(r, c) ? "───" : "   ") : "");
      out += [...line].map((ch, i) => (ch !== " " && i > reveal ? SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)] : ch)).join("") + "\n";
      if (r === ROWS) break;
      line = "";
      for (let c = 0; c <= COLS; c++) {
        line += left(r, c) ? (c * 4 > reveal ? "▒" : "│") : " ";
        if (c === COLS) break;
        const k = `${r},${c}`;
        const cell = reveal < Infinity ? " " : r === pr && c === pc ? "<b>@</b>" : r === ROWS - 1 && c === COLS - 1 ? "<i>⌂</i>" : trail.has(k) ? "<s>·</s>" : " ";
        line += ` ${cell} `;
      }
      out += line + "\n";
    }
    pre.innerHTML = out.trimEnd();
  }

  const open = (r: number, c: number, dr: number, dc: number) =>
    dr === -1 ? !top(r, c) : dr === 1 ? !top(r + 1, c) : dc === -1 ? c > 0 && !left(r, c) : c < COLS - 1 && !left(r, c + 1);

  function bonk() {
    if (reduced) return;
    card.classList.remove("bonk");
    void card.offsetWidth;
    card.classList.add("bonk");
  }

  function step(dr: number, dc: number) {
    if (won) return false;
    if (!open(pr, pc, dr, dc)) return false;
    pr += dr;
    pc += dc;
    moves++;
    trail.add(`${pr},${pc}`);
    if (pr === ROWS - 1 && pc === COLS - 1) {
      won = true;
      card.classList.add("won");
      status.textContent = `Home in ${moves} moves. Taking you there…`;
      timer = window.setTimeout(() => home.click(), reduced ? 300 : 1100);
    } else status.textContent = `${moves} move${moves === 1 ? "" : "s"}`;
    draw();
    return true;
  }

  function walk(dr: number, dc: number) {
    if (!step(dr, dc)) bonk();
  }

  // Slide along a corridor until a junction, a dead end, or the exit.
  function run(dr: number, dc: number) {
    clearInterval(slide);
    if (!step(dr, dc)) return bonk();
    const exits = () => [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => open(pr, pc, a, b)).length;
    slide = window.setInterval(() => {
      if (won || exits() !== 2 || !step(dr, dc)) clearInterval(slide);
    }, reduced ? 0 : 55);
  }

  function reset() {
    clearInterval(slide);
    clearTimeout(timer);
    pr = pc = moves = 0;
    won = false;
    trail = new Set(["0,0"]);
    card.classList.remove("won");
    status.textContent = "Arrow keys, WASD or swipe.";
    draw();
  }

  const KEYS: Record<string, [number, number]> = { ArrowUp: [-1, 0], KeyW: [-1, 0], ArrowDown: [1, 0], KeyS: [1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] };
  const DIRS: Record<string, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };

  function key(e: KeyboardEvent) {
    const d = KEYS[e.code];
    if (!d || e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    walk(d[0], d[1]);
  }

  let sx = 0, sy = 0;
  const press = (e: PointerEvent) => { sx = e.clientX; sy = e.clientY; };
  function release(e: PointerEvent) {
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) run(0, Math.sign(dx));
    else run(Math.sign(dy), 0);
  }
  const padClick = (e: Event) => {
    const d = DIRS[(e.currentTarget as HTMLElement).dataset.dir!];
    run(d[0], d[1]);
  };

  // Draw in: walls scramble from left to right, then settle.
  if (reduced) draw();
  else {
    const start = performance.now();
    const width = COLS * 4 + 1;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      draw(t < 1 ? t * width : Infinity);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(start);
  }

  addEventListener("keydown", key);
  card.addEventListener("pointerdown", press);
  card.addEventListener("pointerup", release);
  again.addEventListener("click", reset);
  pad.forEach((b) => b.addEventListener("click", padClick));
  return () => {
    cancelAnimationFrame(frame);
    clearInterval(slide);
    clearTimeout(timer);
    removeEventListener("keydown", key);
    card.removeEventListener("pointerdown", press);
    card.removeEventListener("pointerup", release);
    again.removeEventListener("click", reset);
    pad.forEach((b) => b.removeEventListener("click", padClick));
  };
}

export default function NotFound({ homeHref = "/", title = "You're lost. Literally.", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => labyrinth(ref.current!), []);

  return (
    <div className="nf-maze" ref={ref}>
      <style>{css}</style>
      <main className="wrap">
        <p className="kicker">Puzzle no. 404</p>
        <h1>{title}</h1>
        <p className="lede">This maze was built from the address you typed, <code className="path">/</code>. Same address, same maze. Walk the <b>@</b> to the <b>⌂</b> to get home.</p>
        <div className="card">
          <pre className="maze" role="img" aria-label="A maze. Use the arrow keys or swipe to move, or skip it with the link below." />
        </div>
        <p className="status" aria-live="polite">Arrow keys, WASD or swipe.</p>
        <div className="controls">
          <div className="pad" aria-label="Move">
            <button type="button" data-dir="up" aria-label="Up">↑</button>
            <button type="button" data-dir="left" aria-label="Left">←</button>
            <button type="button" data-dir="down" aria-label="Down">↓</button>
            <button type="button" data-dir="right" aria-label="Right">→</button>
          </div>
          <button className="again" type="button">Start over</button>
          <a className="home" href={homeHref}>Skip the maze, go home</a>
        </div>
        <nav className="links" aria-label="Other pages">
          Or try: {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
      </main>
    </div>
  );
}

const css = `
.nf-maze {
  --ink: #1f1c18;
  --red: #c8381f;
  --mono: ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1.5rem, 5vw, 3rem) clamp(.75rem, 3vw, 2rem);
  background:
    linear-gradient(rgba(31, 28, 24, .045) 1px, transparent 1px) 0 0 / 100% 1.5rem,
    #f2eee3;
  color: var(--ink);
  font: 400 1rem/1.5 Georgia, "Iowan Old Style", "Palatino Linotype", serif;
  text-align: center;
  box-sizing: border-box;
  overflow-x: hidden;
}
.nf-maze *, .nf-maze *::before, .nf-maze *::after { box-sizing: border-box; }
.nf-maze .wrap { display: flex; flex-direction: column; align-items: center; max-width: 100%; }
.nf-maze .kicker { margin: 0; font: 600 .75rem/1 var(--mono); letter-spacing: .2em; text-transform: uppercase; opacity: .6; }
.nf-maze h1 { margin: .5rem 0 .4rem; font-size: clamp(1.8rem, 6vw, 2.75rem); font-weight: 700; font-style: italic; line-height: 1.05; letter-spacing: -.01em; }
.nf-maze .lede { max-width: 32rem; margin: 0 0 1.25rem; color: #514a40; text-wrap: pretty; }
.nf-maze code { padding: 0 .25em; background: rgba(31, 28, 24, .07); font: .88em var(--mono); overflow-wrap: anywhere; }
.nf-maze .card {
  position: relative;
  padding: clamp(.5rem, 2vw, 1.1rem);
  border: 2px solid var(--ink);
  background: #fbf9f3;
  box-shadow: 6px 6px 0 var(--ink);
  touch-action: none;
}
.nf-maze .maze {
  margin: 0;
  font: 400 min(1.2rem, calc((100vw - 3.5rem) / 49 / .62)) / 1.2 var(--mono);
  text-align: left;
  white-space: pre;
  -webkit-user-select: none;
  user-select: none;
}
.nf-maze .maze b, .nf-maze .maze i, .nf-maze .maze s { display: inline-block; width: 1ch; font-style: normal; text-align: center; text-decoration: none; }
.nf-maze .maze b { color: var(--red); font-weight: 800; }
.nf-maze .maze i { color: #1f6f5c; font-weight: 800; }
.nf-maze .maze s { color: var(--red); opacity: .45; }
.nf-maze .bonk { animation: nf-maze-bonk .25s; }
@keyframes nf-maze-bonk { 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
.nf-maze .won .maze b { animation: nf-maze-hop .5s infinite alternate; }
@keyframes nf-maze-hop { to { transform: translateY(-.25em); } }
.nf-maze .status { min-height: 1.5em; margin: .9rem 0 0; font: .8125rem/1.5 var(--mono); opacity: .75; }
.nf-maze .controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .9rem 1.5rem; margin-top: .9rem; }
.nf-maze .pad { display: grid; grid-template-columns: repeat(3, 2.6rem); grid-template-rows: repeat(2, 2.3rem); gap: .3rem; }
.nf-maze .pad button, .nf-maze .again {
  border: 2px solid var(--ink);
  border-radius: 6px;
  background: #fbf9f3;
  color: var(--ink);
  font: 700 1rem/1 var(--mono);
  cursor: pointer;
  box-shadow: 2px 2px 0 var(--ink);
}
.nf-maze .pad button:active, .nf-maze .again:active { transform: translate(2px, 2px); box-shadow: none; }
.nf-maze .pad [data-dir="up"] { grid-column: 2; }
.nf-maze .pad [data-dir="left"] { grid-column: 1; grid-row: 2; }
.nf-maze .pad [data-dir="down"] { grid-column: 2; grid-row: 2; }
.nf-maze .pad [data-dir="right"] { grid-column: 3; grid-row: 2; }
.nf-maze .again { padding: .55rem .9rem; font-size: .8125rem; }
.nf-maze .home {
  padding: .7rem 1.2rem;
  border-radius: 6px;
  background: var(--ink);
  color: #f2eee3;
  font: 700 .9375rem/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-decoration: none;
}
.nf-maze .home:hover { background: var(--red); }
.nf-maze .links { margin: 1.25rem 0 0; font-size: .9375rem; }
.nf-maze .links a { margin: 0 .35rem; color: inherit; text-decoration: underline; text-decoration-color: rgba(31, 28, 24, .35); text-underline-offset: 3px; }
.nf-maze a:focus-visible, .nf-maze button:focus-visible { outline: 3px solid var(--red); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  .nf-maze .bonk, .nf-maze .won .maze b { animation: none; }
}`;
