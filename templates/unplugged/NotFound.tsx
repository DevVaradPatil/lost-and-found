"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  links?: Link[];
};
type Point = { x: number; y: number };
type Pt = Point & { px: number; py: number };
type Spark = Point & { vx: number; vy: number; life: number };

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// A verlet rope hangs from the sign. Drag its plug into the socket (or press
// the button) and the power comes back, then we head home.
function unplugged(root: HTMLElement, { homeHref }: { homeHref: string }) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const sign = root.querySelector(".sign")!;
  const socket = root.querySelector(".socket")!;
  const status = root.querySelector(".status")!;
  const button = root.querySelector<HTMLButtonElement>(".reconnect")!;
  const N = 26;
  const G = 0.5; // px per step², at 60 steps a second
  let pts: Pt[] = [];
  let seg = 0;
  let anchor = { x: 0, y: 0 };
  let plugAt = { x: 0, y: 0 };
  let drag: Point | null = null; // pointer position while dragging the plug
  let tween: { from: Point; start: number } | null = null; // { from, start } while "plug it back in" animates
  let connected = false;
  let sparks: Spark[] = [];
  let frame = 0;
  let still = 0;
  let timer = 0;

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const box = root.getBoundingClientRect();
    canvas.width = box.width * dpr;
    canvas.height = box.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = sign.getBoundingClientRect();
    const k = socket.getBoundingClientRect();
    anchor = { x: s.right - box.left - s.width * 0.08, y: s.bottom - box.top - s.height * 0.12 };
    plugAt = { x: k.left - box.left + k.width / 2, y: k.top - box.top + k.height / 2 + 6 };
    const reach = Math.hypot(plugAt.x - anchor.x, plugAt.y - anchor.y);
    const length = Math.max(reach * 1.15, box.height * 0.25);
    seg = length / (N - 1);
    // Start out swinging from the side (or already hanging, for reduced motion).
    pts = Array.from({ length: N }, (_, i) => {
      const x = anchor.x - (reduced ? 0 : i * seg * 0.7);
      const y = anchor.y + i * seg * (reduced ? 1 : 0.7);
      return { x, y, px: x, py: y };
    });
    if (connected) pts[N - 1] = { ...plugAt, px: plugAt.x, py: plugAt.y };
    if (reduced) for (let i = 0; i < 400; i++) step();
    wake();
  }

  function step() {
    let energy = 0;
    for (let i = 1; i < N; i++) {
      const p = pts[i];
      // Damped, and capped so a fast fling can't launch the cable off screen.
      const vx = Math.max(-20, Math.min(20, (p.x - p.px) * 0.985));
      const vy = Math.max(-20, Math.min(20, (p.y - p.py) * 0.985));
      energy += vx * vx + vy * vy;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + G;
    }
    const end = pts[N - 1];
    const hold = connected ? plugAt : drag || tweenPoint();
    if (hold) {
      // Chase the target at a capped speed: a sudden jump would yank the whole rope.
      const dx = hold.x - end.x;
      const dy = hold.y - end.y;
      const d = Math.hypot(dx, dy);
      const k = d > 24 ? 24 / d : 1;
      end.x += dx * k;
      end.y += dy * k;
    }
    for (let k = 0; k < 14; k++) {
      pts[0].x = anchor.x;
      pts[0].y = anchor.y;
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const diff = (d - seg) / d;
        const pinnedA = i === 0;
        const pinnedB = i + 1 === N - 1 && hold;
        const wa = pinnedA ? 0 : pinnedB ? 1 : 0.5;
        const wb = pinnedB ? 0 : pinnedA ? 1 : 0.5;
        a.x += dx * diff * wa;
        a.y += dy * diff * wa;
        b.x -= dx * diff * wb;
        b.y -= dy * diff * wb;
      }
    }
    return energy;
  }

  function tweenPoint(): Point | null {
    if (!tween) return null;
    const t = Math.min(1, (performance.now() - tween.start) / 700);
    const e = 1 - (1 - t) ** 3;
    if (t === 1) { tween = null; connect(); return plugAt; }
    return { x: tween.from.x + (plugAt.x - tween.from.x) * e, y: tween.from.y + (plugAt.y - tween.from.y) * e };
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < N - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
    ctx.strokeStyle = "#0b0c0e";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, .14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // The plug points along the last bit of cable.
    const a = pts[N - 2];
    const b = pts[N - 1];
    const angle = connected ? Math.PI / 2 : Math.atan2(b.y - a.y, b.x - a.x);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(angle - Math.PI / 2);
    ctx.fillStyle = "#c7c9ce";
    ctx.fillRect(-7, 14, 4, 13);
    ctx.fillRect(3, 14, 4, 13);
    ctx.fillStyle = "#1a1b1f";
    ctx.beginPath();
    ctx.roundRect(-13, -14, 26, 30, 5);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, .12)";
    ctx.fillRect(-9, -10, 3, 22);
    ctx.restore();

    for (const s of sparks) {
      ctx.strokeStyle = `rgba(255, ${190 + Math.random() * 60}, 120, ${s.life})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2);
      ctx.stroke();
    }
  }

  function loop() {
    const energy = step();
    sparks = sparks.filter((s) => (s.life -= 0.025) > 0);
    for (const s of sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.35; }
    draw();
    still = energy < 0.002 && !drag && !tween && !sparks.length ? still + 1 : 0;
    frame = still > 30 ? 0 : requestAnimationFrame(loop); // sleep once settled
  }
  function wake() {
    still = 0;
    if (!frame) frame = requestAnimationFrame(loop);
  }

  function connect() {
    if (connected) return;
    connected = true;
    root.classList.add("on");
    status.textContent = "Power's back. Taking you home…";
    button.disabled = true;
    if (!reduced) {
      sparks = Array.from({ length: 26 }, () => {
        const t = Math.random() * Math.PI * 2;
        const v = 2 + Math.random() * 5;
        return { x: plugAt.x, y: plugAt.y - 20, vx: Math.cos(t) * v, vy: Math.sin(t) * v - 2, life: 1 };
      });
    }
    wake();
    timer = window.setTimeout(() => go(homeHref), reduced ? 600 : 1500);
  }
  function go(href: string) {
    const a = Object.assign(document.createElement("a"), { href });
    a.hidden = true;
    root.append(a);
    a.click();
    a.remove();
  }

  const local = (e: PointerEvent): Point => {
    const box = root.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  function down(e: PointerEvent) {
    if (connected || tween) return;
    const p = local(e);
    const end = pts[N - 1];
    if (Math.hypot(p.x - end.x, p.y - end.y) > 36) return;
    drag = p;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
    wake();
  }
  function move(e: PointerEvent) {
    const p = local(e);
    if (drag) {
      drag = p;
      if (Math.hypot(p.x - plugAt.x, p.y - plugAt.y) < 34) { drag = null; connect(); }
      return;
    }
    const end = pts[N - 1];
    canvas.style.cursor = !connected && Math.hypot(p.x - end.x, p.y - end.y) < 36 ? "grab" : "";
  }
  function up() {
    drag = null;
    canvas.style.cursor = "";
  }
  function reconnect() {
    if (connected || tween) return;
    if (reduced) return connect();
    tween = { from: { x: pts[N - 1].x, y: pts[N - 1].y }, start: performance.now() };
    wake();
  }

  const resize = new ResizeObserver(layout);
  resize.observe(root);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  button.addEventListener("click", reconnect);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    resize.disconnect();
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    button.removeEventListener("click", reconnect);
  };
}

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => unplugged(ref.current!, { homeHref }), [homeHref]);

  return (
    <div className="nf-unplugged" ref={ref}>
      <style>{css}</style>
      <div className="socket" aria-hidden="true"><i /><i /></div>
      <p className="sign" aria-hidden="true">404</p>
      <canvas aria-hidden="true" />
      <div className="copy">
        <h1>{title}</h1>
        <p className="status" aria-live="polite">Something came unplugged. Drag the plug into the socket to get back home.</p>
        <div className="actions">
          <button className="reconnect" type="button">Plug it back in</button>
          <a className="home" href={homeHref}>Go home</a>
        </div>
        <nav className="links" aria-label="Other pages">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
      </div>
    </div>
  );
}

const css = `
.nf-unplugged {
  --pink: #ff4fd8;
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: radial-gradient(ellipse 80% 60% at 50% 18%, #2c2f36, #16181c 70%);
  color: #d9dbe0;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
  transition: background-color .6s;
}
.nf-unplugged *, .nf-unplugged *::before, .nf-unplugged *::after { box-sizing: border-box; }
.nf-unplugged::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 70% 50% at 50% 18%, rgba(255, 79, 216, .22), transparent 70%);
  opacity: 0;
  transition: opacity .8s;
  pointer-events: none;
}
.nf-unplugged.on::before { opacity: 1; }
.nf-unplugged canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }

/* The neon sign: dead tubes until the power comes back */
.nf-unplugged .sign {
  position: absolute;
  top: 9%;
  left: 50%;
  margin: 0;
  color: transparent;
  font: 800 clamp(5rem, 24vmin, 13rem)/1 "Arial Rounded MT Bold", "Nunito", "Segoe UI", system-ui, sans-serif;
  letter-spacing: .04em;
  -webkit-text-stroke: clamp(2px, .5vmin, 4px) #4b4f58;
  transform: translateX(-50%);
  pointer-events: none;
  user-select: none;
}
.nf-unplugged.on .sign { -webkit-text-stroke-color: #ffb3f0; text-shadow: 0 0 6px var(--pink), 0 0 22px var(--pink), 0 0 60px #ff2fc8; animation: nf-unplugged-flicker 1s steps(1) both; }
@keyframes nf-unplugged-flicker { 0%, 20%, 34% { opacity: 1; } 12%, 28% { opacity: .2; } }

.nf-unplugged .socket {
  position: absolute;
  top: 40%;
  left: calc(50% + clamp(5.5rem, 26vmin, 17rem)); /* beside the sign, so the cable stays short */
  display: grid;
  grid-auto-flow: column;
  place-content: center;
  gap: 12px;
  width: 58px;
  height: 74px;
  border-radius: 10px;
  background: linear-gradient(#f1f0ea, #cfcdc4);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, .4), 0 8px 18px rgba(0, 0, 0, .45);
  pointer-events: none;
}
.nf-unplugged .socket i { width: 7px; height: 20px; border-radius: 3px; background: #2a2a2a; }

.nf-unplugged .copy { position: absolute; left: 50%; bottom: clamp(1.5rem, 7vh, 4rem); width: min(92%, 34rem); transform: translateX(-50%); text-align: center; pointer-events: none; }
.nf-unplugged .copy a, .nf-unplugged .copy button { pointer-events: auto; }
.nf-unplugged h1 { margin: 0; color: #fff; font-size: clamp(1.6rem, 4vw, 2.4rem); font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
.nf-unplugged .status { margin: .6rem 0 1.2rem; color: #a3a7b0; }
.nf-unplugged .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
.nf-unplugged .reconnect, .nf-unplugged .home {
  padding: .65rem 1.1rem;
  border: 1px solid #4b4f58;
  border-radius: 8px;
  background: #24272d;
  color: #fff;
  font: 600 .9375rem/1.2 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-decoration: none;
  cursor: pointer;
}
.nf-unplugged .home { border-color: transparent; background: #fff; color: #16181c; }
.nf-unplugged .links { display: flex; flex-wrap: wrap; justify-content: center; gap: .25rem 1rem; margin-top: 1.1rem; font-size: .875rem; }
.nf-unplugged .links a { color: #a3a7b0; text-decoration: underline; text-underline-offset: 3px; }
.nf-unplugged a:focus-visible, .nf-unplugged button:focus-visible { outline: 2px solid var(--pink); outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .nf-unplugged, .nf-unplugged::before { transition: none; }
  .nf-unplugged.on .sign { animation: none; }
}
`;
