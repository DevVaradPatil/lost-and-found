"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** The first four get holes on the board; all are listed under it. */
  links?: Link[];
};
type Rect = { x: number; y: number; w: number; h: number };
type Hole = { x: number; y: number; i: number };

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// A tilt board in world units (16×10, or 10×16 on narrow screens). "404" is built from
// walls; the 0 has a door at the bottom and the Home hole inside. The marble rolls toward
// the pointer (or arrow keys, or the phone's tilt). Dropping it in a hole follows that link.
function marbleRun(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const table = root.querySelector<HTMLElement>(".table")!;
  const board = root.querySelector<HTMLElement>(".board")!;
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const stat = document.createElement("canvas");
  const msg = root.querySelector<HTMLElement>(".msg")!;
  const stay = root.querySelector<HTMLButtonElement>(".stay")!;
  const motionBtn = root.querySelector<HTMLButtonElement>(".motion")!;
  const anchors = [...root.querySelectorAll<HTMLAnchorElement>(".links a")]; // Home first
  const HINT = coarse ? "Drag across the board to tilt it." : "Point at the board to tilt it, or use the arrow keys.";
  const R = 0.32, HOLE = 0.45, G = 26, BOUNCE = 0.35, MAXV = 12;

  let W = 16, H = 10, k = 1, tall: boolean | null = null;
  let walls: Rect[] = [], holes: Hole[] = [], start = { x: 1, y: 1 };
  const ball = { x: 1, y: 1, vx: 0, vy: 0 };
  const tilt = { x: 0, y: 0 };
  const point = { x: 0, y: 0 };
  const orient: { x: number; y: number; on: boolean; base: { x: number; y: number } | null } = { x: 0, y: 0, on: false, base: null };
  const keys = new Set<string>();
  let held: Hole | null = null, sink = 0, raf = 0, last = 0, timer = 0;

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

  function build() {
    W = tall ? 10 : 16;
    H = tall ? 16 : 10;
    const t = 0.3;
    walls = [{ x: 0, y: 0, w: W, h: t }, { x: 0, y: H - t, w: W, h: t }, { x: 0, y: 0, w: t, h: H }, { x: W - t, y: 0, w: t, h: H }];
    const dw = tall ? 2.4 : 3, dh = tall ? 4 : 5, s = tall ? 0.5 : 0.55, gap = tall ? 0.6 : 1.2;
    const x0 = (W - 3 * dw - 2 * gap) / 2, y0 = tall ? 2.6 : 2.4;
    const four = (x: number) => walls.push({ x, y: y0, w: s, h: dh * 0.6 }, { x, y: y0 + dh * 0.6 - s, w: dw, h: s }, { x: x + dw * 0.6, y: y0, w: s, h: dh });
    four(x0);
    four(x0 + 2 * (dw + gap));
    const zx = x0 + dw + gap, side = (dw - 1.1) / 2; // the 0, with a 1.1-wide door at the bottom
    walls.push({ x: zx, y: y0, w: dw, h: s }, { x: zx, y: y0, w: s, h: dh }, { x: zx + dw - s, y: y0, w: s, h: dh },
      { x: zx, y: y0 + dh - s, w: side, h: s }, { x: zx + dw - side, y: y0 + dh - s, w: side, h: s });
    holes = [{ x: zx + dw / 2, y: y0 + dh * 0.6, i: 0 }];
    // ponytail: holes for the first four links only; the full list is always below the board.
    const n = Math.min(anchors.length - 1, 4);
    for (let j = 0; j < n; j++) {
      if (tall) holes.push({ x: j % 2 ? 7.4 : 2.6, y: j < 2 ? 9.4 : 13.4, i: j + 1 });
      else holes.push({ x: 1.4 + ((W - 2.8) * (j + 0.5)) / n, y: H - 1.05, i: j + 1 });
    }
    if (tall) walls.push({ x: 3.4, y: 11.2, w: 3.2, h: 0.4 });
    start = { x: 1, y: 1.1 };
  }

  function resize() {
    const t = table.clientWidth < 560;
    if (t !== tall) {
      tall = t;
      root.classList.toggle("tall", tall);
      build();
      respawn();
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth || 1;
    k = (cw / W) * dpr;
    canvas.width = stat.width = Math.round(W * k);
    canvas.height = stat.height = Math.round(H * k);
    paint();
    draw();
  }

  // The board, walls, holes and labels: drawn once per resize.
  function paint() {
    const g = stat.getContext("2d")!;
    g.setTransform(k, 0, 0, k, 0, 0);
    const wood = g.createLinearGradient(0, 0, W, H);
    wood.addColorStop(0, "#e2b47a");
    wood.addColorStop(1, "#c98f52");
    g.fillStyle = wood;
    g.fillRect(0, 0, W, H);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.strokeStyle = "rgba(120, 70, 30, .13)";
    g.lineWidth = 0.03;
    for (let i = 0; i < 36; i++) {
      const y = rnd() * H;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= W; x += W / 10) g.lineTo(x, y + Math.sin(x * 0.7 + i) * 0.12 + (rnd() - 0.5) * 0.05);
      g.stroke();
    }
    for (const h of holes) {
      const rg = g.createRadialGradient(h.x, h.y - 0.1, 0.05, h.x, h.y, HOLE);
      rg.addColorStop(0, "#120a05");
      rg.addColorStop(1, "#3b2414");
      g.fillStyle = rg;
      g.beginPath();
      g.arc(h.x, h.y, HOLE, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = 0.07;
      g.strokeStyle = h.i === 0 ? "#f2c14e" : "rgba(255, 240, 215, .6)";
      g.stroke();
    }
    g.shadowColor = "rgba(60, 30, 10, .45)";
    g.shadowBlur = 0.2 * k;
    g.shadowOffsetX = 0.05 * k;
    g.shadowOffsetY = 0.1 * k;
    g.fillStyle = "#8b5a2b";
    for (const w of walls) g.fillRect(w.x, w.y, w.w, w.h);
    g.shadowColor = "transparent";
    g.fillStyle = "rgba(255, 220, 170, .35)";
    for (const w of walls) g.fillRect(w.x, w.y, w.w, 0.07);
    // Labels in pixel space: tiny fonts under a big transform render badly in some browsers.
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.textAlign = "center";
    g.font = `800 ${0.36 * k}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    g.fillStyle = "#4a2a12";
    for (const h of holes) g.fillText(anchors[h.i].textContent!.trim().toUpperCase(), h.x * k, (h.y - HOLE - 0.2) * k);
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(stat, 0, 0);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const r = R * (1 - sink * 0.55);
    ctx.fillStyle = `rgba(40, 20, 5, ${0.3 * (1 - sink)})`;
    ctx.beginPath();
    ctx.arc(ball.x + 0.07, ball.y + 0.11, r, 0, Math.PI * 2);
    ctx.fill();
    const rg = ctx.createRadialGradient(ball.x - r * 0.35, ball.y - r * 0.4, r * 0.08, ball.x, ball.y, r);
    rg.addColorStop(0, "#ffffff");
    rg.addColorStop(0.35, "#b9c6d1");
    rg.addColorStop(1, "#47525e");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function collide(w: Rect) {
    const cx = clamp(ball.x, w.x, w.x + w.w);
    const cy = clamp(ball.y, w.y, w.y + w.h);
    const dx = ball.x - cx, dy = ball.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= R * R) return;
    let d = Math.sqrt(d2), nx = 0, ny = 0;
    if (d > 1e-6) {
      nx = dx / d;
      ny = dy / d;
    } else {
      // Centre inside the wall: push out through the nearest side.
      const l = ball.x - w.x, rt = w.x + w.w - ball.x, tp = ball.y - w.y, b = w.y + w.h - ball.y;
      const m = Math.min(l, rt, tp, b);
      if (m === l) nx = -1; else if (m === rt) nx = 1; else if (m === tp) ny = -1; else ny = 1;
      d = -m;
    }
    ball.x += nx * (R - d);
    ball.y += ny * (R - d);
    const vn = ball.vx * nx + ball.vy * ny;
    if (vn < 0) {
      ball.vx -= (1 + BOUNCE) * vn * nx;
      ball.vy -= (1 + BOUNCE) * vn * ny;
    }
  }

  function physics(dt: number) {
    const h = dt / 4;
    for (let s = 0; s < 4; s++) {
      ball.vx += tilt.x * G * h;
      ball.vy += tilt.y * G * h;
      const f = 1 - 1.1 * h;
      ball.vx *= f;
      ball.vy *= f;
      for (const hole of holes) {
        const dx = hole.x - ball.x, dy = hole.y - ball.y, d = Math.hypot(dx, dy);
        if (d >= HOLE) continue;
        const speed = Math.hypot(ball.vx, ball.vy);
        if (d < HOLE * 0.6 && speed < 7) return capture(hole);
        const pull = 60 * (1 - d / HOLE) * h;
        ball.vx = (ball.vx + (dx / (d || 1)) * pull) * (1 - 3 * h);
        ball.vy = (ball.vy + (dy / (d || 1)) * pull) * (1 - 3 * h);
      }
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > MAXV) {
        ball.vx *= MAXV / speed;
        ball.vy *= MAXV / speed;
      }
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      for (const w of walls) collide(w);
    }
  }

  function capture(hole: Hole) {
    held = hole;
    ball.x = hole.x;
    ball.y = hole.y;
    ball.vx = ball.vy = 0;
    const a = anchors[hole.i];
    msg.textContent = hole.i === 0 ? "Going home…" : `Rolling to ${a.textContent!.trim()}…`;
    stay.hidden = false;
    timer = window.setTimeout(() => {
      a.click();
      timer = window.setTimeout(respawn, 1200); // still here (preview, or a link that opened elsewhere)
    }, reduced ? 500 : 1100);
  }

  function respawn() {
    clearTimeout(timer);
    held = null;
    sink = 0;
    Object.assign(ball, start, { vx: 0, vy: 0 });
    stay.hidden = true;
    msg.textContent = HINT;
    wake();
  }

  function target() {
    if (keys.size) {
      return {
        x: (keys.has("ArrowRight") ? 1 : 0) - (keys.has("ArrowLeft") ? 1 : 0),
        y: (keys.has("ArrowDown") ? 1 : 0) - (keys.has("ArrowUp") ? 1 : 0),
      };
    }
    return orient.on ? orient : point;
  }

  function frame(now: number) {
    const dt = Math.min(1 / 30, (now - last) / 1000 || 0);
    last = now;
    const aim = target();
    const ease = Math.min(1, dt * 10);
    tilt.x += (aim.x - tilt.x) * ease;
    tilt.y += (aim.y - tilt.y) * ease;
    if (held) sink = Math.min(1, sink + dt * (reduced ? 10 : 4));
    else physics(dt);
    draw();
    if (!reduced) board.style.transform = `rotateX(${(-tilt.y * 5).toFixed(2)}deg) rotateY(${(tilt.x * 5).toFixed(2)}deg)`;
    const still = Math.hypot(ball.vx, ball.vy) < 0.02 && Math.hypot(tilt.x, tilt.y) < 0.01 && !aim.x && !aim.y;
    if (held ? sink >= 1 : still) raf = 0;
    else raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function pointerMove(e: PointerEvent) {
    if (e.pointerType !== "mouse" && !e.buttons && e.type !== "pointerdown") return;
    const r = board.getBoundingClientRect();
    point.x = clamp(((e.clientX - r.left) / r.width - 0.5) * 2.6, -1, 1);
    point.y = clamp(((e.clientY - r.top) / r.height - 0.5) * 2.6, -1, 1);
    wake();
  }
  function pointerEnd(e: PointerEvent) {
    if (e.type === "pointerup" && e.pointerType === "mouse") return;
    point.x = point.y = 0;
    wake();
  }

  function keyDown(e: KeyboardEvent) {
    if (!e.key.startsWith("Arrow") || e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.("input, textarea, select")) return;
    e.preventDefault();
    keys.add(e.key);
    wake();
  }
  function keyUp(e: KeyboardEvent) {
    keys.delete(e.key);
    wake();
  }
  function blur() {
    keys.clear();
    point.x = point.y = 0;
    wake();
  }

  function onOrient(e: DeviceOrientationEvent) {
    if (e.beta == null || e.gamma == null) return;
    let x: number = e.gamma, y: number = e.beta;
    const angle = screen.orientation ? screen.orientation.angle : 0;
    if (angle === 90) [x, y] = [y, -x];
    else if (angle === 270) [x, y] = [-y, x];
    if (!orient.base) orient.base = { x, y }; // however the phone is held when play starts is "flat"
    orient.x = clamp((x - orient.base.x) / 18, -1, 1);
    orient.y = clamp((y - orient.base.y) / 18, -1, 1);
    wake();
  }
  async function enableMotion() {
    const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof D.requestPermission === "function") {
      try {
        if ((await D.requestPermission()) !== "granted") return;
      } catch {
        return;
      }
    }
    orient.on = true;
    orient.base = null;
    motionBtn.hidden = true;
    msg.textContent = "Tilt your phone to roll the marble.";
    addEventListener("deviceorientation", onOrient);
  }

  const pageShow = (e: PageTransitionEvent) => { if (e.persisted) respawn(); };

  motionBtn.hidden = !(coarse && "DeviceOrientationEvent" in window);
  const ro = new ResizeObserver(resize);
  ro.observe(table);
  table.addEventListener("pointermove", pointerMove);
  table.addEventListener("pointerdown", pointerMove);
  table.addEventListener("pointerup", pointerEnd);
  table.addEventListener("pointercancel", pointerEnd);
  table.addEventListener("pointerleave", pointerEnd);
  addEventListener("keydown", keyDown);
  addEventListener("keyup", keyUp);
  addEventListener("blur", blur);
  addEventListener("pageshow", pageShow);
  stay.addEventListener("click", respawn);
  motionBtn.addEventListener("click", enableMotion);
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    ro.disconnect();
    table.removeEventListener("pointermove", pointerMove);
    table.removeEventListener("pointerdown", pointerMove);
    table.removeEventListener("pointerup", pointerEnd);
    table.removeEventListener("pointercancel", pointerEnd);
    table.removeEventListener("pointerleave", pointerEnd);
    removeEventListener("keydown", keyDown);
    removeEventListener("keyup", keyUp);
    removeEventListener("blur", blur);
    removeEventListener("pageshow", pageShow);
    removeEventListener("deviceorientation", onOrient);
    stay.removeEventListener("click", respawn);
    motionBtn.removeEventListener("click", enableMotion);
  };
}

export default function NotFound({ homeHref = "/", title = "This page rolled away.", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => marbleRun(ref.current!), [homeHref, links]);

  return (
    <div className="nf-marble" ref={ref}>
      <style>{css}</style>
      <main className="wrap">
        <h1>{title}</h1>
        <p className="lede">Tilt the board to roll the marble. The hole inside the 0 goes home. The others go where they say.</p>
        <div className="table">
          <div className="board">
            <canvas role="img" aria-label="A wooden tilt board with a marble and labelled holes. The links below go to the same places." />
          </div>
        </div>
        <p className="status" aria-live="polite"><span className="msg" /> <button className="stay" type="button" hidden>Stay here</button></p>
        <button className="motion" type="button" hidden>Tilt to play</button>
        <nav className="links" aria-label="Pages">
          <a className="home" href={homeHref}>Home</a>
          {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
      </main>
    </div>
  );
}

const css = `
.nf-marble {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1.25rem, 4vw, 2.5rem) clamp(.75rem, 3vw, 2rem);
  background: radial-gradient(ellipse at 50% 0%, #2f4858, #1b2a33 70%);
  color: #f6ead7;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-align: center;
  box-sizing: border-box;
  overflow-x: hidden;
}
.nf-marble *, .nf-marble *::before, .nf-marble *::after { box-sizing: border-box; }
.nf-marble .wrap { width: min(100%, 54rem); }
.nf-marble h1 { margin: 0; font-size: clamp(1.9rem, 6vw, 3rem); font-weight: 800; line-height: 1.05; letter-spacing: -.02em; }
.nf-marble .lede { max-width: 34rem; margin: .6rem auto 1.25rem; color: #c5d2d9; text-wrap: pretty; }
.nf-marble .table { display: flex; justify-content: center; perspective: 1100px; touch-action: none; }
.nf-marble .board {
  width: min(100%, 52rem);
  width: min(100%, 52rem, (100dvh - 16rem) * 1.6);
  min-width: min(100%, 20rem);
  overflow: hidden;
  border: clamp(8px, 1.6vw, 14px) solid #5d3a1c;
  border-radius: 14px;
  background: #c98f52;
  box-shadow: 0 30px 50px -20px rgba(0, 0, 0, .7), inset 0 0 0 1px rgba(255, 255, 255, .1);
  will-change: transform;
}
.nf-marble.tall .board { width: min(100%, 26rem); }
.nf-marble canvas { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; }
.nf-marble.tall canvas { aspect-ratio: 10 / 16; }
.nf-marble .status { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .4rem .75rem; min-height: 2.5rem; margin: 1rem 0 0; color: #d8e2e7; font-size: .9375rem; }
.nf-marble .stay, .nf-marble .motion {
  padding: .45rem .9rem;
  border: 1.5px solid #f6ead7;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: 600 .875rem/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  cursor: pointer;
}
.nf-marble .motion { margin-top: .25rem; background: #f6ead7; color: #1b2a33; }
.nf-marble [hidden] { display: none; }
.nf-marble .links { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; margin-top: .75rem; }
.nf-marble .links a { padding: .5rem .95rem; border: 1px solid rgba(246, 234, 215, .35); border-radius: 999px; color: inherit; font-size: .875rem; font-weight: 600; text-decoration: none; }
.nf-marble .links a:hover { border-color: #f6ead7; }
.nf-marble .links .home { border-color: #f2c14e; background: #f2c14e; color: #2a1a0c; }
.nf-marble a:focus-visible, .nf-marble button:focus-visible { outline: 3px solid #8fd3ff; outline-offset: 3px; }`;
