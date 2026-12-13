"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  links?: Link[];
};
type Thing = { kind: "wall" | "cable" | "coin"; x: number; w: number; h: number; taken?: boolean };

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// A tiny endless runner. Everything in the world is measured in packet
// sizes (P), so a resize just changes P and the ground line.
function lostPacket(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const code = root.querySelector(".code")!;
  const msg = root.querySelector(".msg")!;
  const play = root.querySelector<HTMLButtonElement>(".play")!;
  const scoreEl = root.querySelector(".score")!;
  const KEY = "nf-lost-packet-best";
  const JUMP = ["Space", "ArrowUp", "KeyW"];
  const DUCK = ["ArrowDown", "KeyS"];
  let best = 0;
  try { best = Number(localStorage.getItem(KEY)) || 0; } catch {}
  let W = 0;
  let H = 0;
  let P = 40;
  let ground = 0;
  let state = "ready";
  let player = { x: 2, y: 0, vy: 0 };
  let things: Thing[] = [];
  let speed = 0;
  let dist = 0;
  let coins = 0;
  let gap = 0;
  let duck = false;
  let duckId = -1;
  let frame = 0;
  let last = 0;
  let timer = 0;
  let shown = "";

  const pad = (n: number) => String(n).padStart(5, "0");
  const score = () => Math.floor(dist * 2) + coins * 25;
  function hud() {
    const text = `HI ${pad(best)}  ${pad(score())}`;
    if (text !== shown) scoreEl.textContent = shown = text;
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const box = root.getBoundingClientRect();
    W = box.width;
    H = box.height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = Math.max(22, Math.min(46, H * 0.06, W * 0.075));
    ground = H * 0.74;
    player.x = Math.max(1.5, (W * 0.15) / P);
    draw(performance.now());
  }

  function spawn() {
    const x = W / P + 1;
    const cable = dist > 120 && Math.random() < 0.35;
    things.push(cable ? { kind: "cable", x, w: 0.5, h: 0.75 } : { kind: "wall", x, w: 0.8, h: 0.9 + Math.random() * 0.7 });
    gap = 7 + Math.random() * 7 + speed * 25;
    if (Math.random() < 0.6) things.push({ kind: "coin", x: x + gap / 2, w: 0.7, h: 1.3 + Math.random() * 1.2 });
  }

  function step(dt: number) {
    speed = Math.min(0.34, speed + 0.00005 * dt);
    dist += speed * dt;
    gap -= speed * dt;
    if (gap <= 0) spawn();
    const p = player;
    if (p.y > 0 || p.vy > 0) {
      p.y = Math.max(0, p.y + p.vy * dt);
      p.vy = p.y ? p.vy - (duck ? 0.07 : 0.022) * dt : 0; // ducking mid-air drops fast
    }
    const ph = duck ? 0.55 : 1;
    things = things.filter((t) => t.x + t.w > -1 && !t.taken);
    for (const t of things) {
      t.x -= speed * dt;
      if (t.x > p.x + 0.85 || t.x + t.w < p.x + 0.15) continue;
      if (t.kind === "coin") {
        if (p.y < t.h + 0.35 && p.y + ph > t.h - 0.35) { t.taken = true; coins++; }
      } else if (t.kind === "wall" ? p.y < t.h - 0.1 : p.y + ph > t.h + 0.05) {
        return die(t.kind === "wall" ? "a firewall" : "a loose cable");
      }
    }
  }

  function draw(now: number) {
    const t = now / 1000;
    ctx.fillStyle = "#0f1420";
    ctx.fillRect(0, 0, W, H);

    // Server racks in the distance, scrolling slower than the ground.
    const scroll = dist * P * 0.3;
    const span = P * 3.2;
    for (let i = Math.floor(scroll / span) - 1, n = i + Math.ceil(W / span) + 2; i < n; i++) {
      const x = i * span - scroll;
      const h = P * (2 + (Math.abs(i * 7919) % 5) * 0.55);
      ctx.fillStyle = "#161d2c";
      ctx.fillRect(x, ground - h, P * 2.4, h);
      for (let k = 0; k < h / (P * 0.5) - 1; k++) {
        ctx.fillStyle = (Math.abs(i * 31 + k * 17) + Math.floor(t * 2)) % 7 === 0 ? "#7ee787" : "#2a3447";
        ctx.fillRect(x + P * 0.3, ground - h + P * 0.35 + k * P * 0.5, P * 0.12, P * 0.12);
      }
    }

    ctx.fillStyle = "#0b0f18";
    ctx.fillRect(0, ground, W, H - ground);
    ctx.strokeStyle = "#3a4660";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ground);
    ctx.lineTo(W, ground);
    ctx.stroke();
    ctx.strokeStyle = "#232c40";
    ctx.setLineDash([P * 0.6, P * 0.9]);
    ctx.lineDashOffset = dist * P;
    ctx.beginPath();
    ctx.moveTo(0, ground + P * 0.5);
    ctx.lineTo(W, ground + P * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const o of things) {
      const x = o.x * P;
      const w = o.w * P;
      if (o.kind === "wall") {
        const h = o.h * P;
        const y = ground - h;
        ctx.fillStyle = "#c2412d";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "#7a2416";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let r = 0; r * P * 0.25 < h; r++) {
          const yy = y + r * P * 0.25;
          const jx = x + w * (r % 2 ? 0.3 : 0.7);
          ctx.moveTo(x, yy);
          ctx.lineTo(x + w, yy);
          ctx.moveTo(jx, yy);
          ctx.lineTo(jx, Math.min(ground, yy + P * 0.25));
        }
        ctx.stroke();
        ctx.fillStyle = "#ffb347";
        for (let f = 0; f < 3; f++) {
          const fx = x + (w * (f + 0.5)) / 3;
          const fh = P * (0.25 + 0.12 * Math.sin(t * 12 + f * 2 + o.x));
          ctx.beginPath();
          ctx.moveTo(fx - P * 0.12, y);
          ctx.lineTo(fx, y - fh);
          ctx.lineTo(fx + P * 0.12, y);
          ctx.fill();
        }
      } else if (o.kind === "cable") {
        const y = ground - o.h * P;
        const cx = x + w / 2;
        ctx.strokeStyle = "#8b95a7";
        ctx.lineWidth = P * 0.14;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, y - P * 0.4);
        ctx.stroke();
        ctx.fillStyle = "#d7dde8";
        ctx.fillRect(cx - P * 0.25, y - P * 0.45, P * 0.5, P * 0.45);
        ctx.fillStyle = "#e0b84a";
        for (let k = -1; k <= 1; k++) ctx.fillRect(cx + k * P * 0.12 - P * 0.03, y - P * 0.12, P * 0.06, P * 0.12);
      } else {
        const cx = x + P * 0.35;
        const cy = ground - o.h * P;
        ctx.fillStyle = "#ffd866";
        ctx.beginPath();
        ctx.arc(cx, cy, P * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#5c4400";
        ctx.font = `700 ${P * 0.26}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("200", cx, cy + 1);
      }
    }

    // The packet: a little envelope with eyes.
    const p = player;
    const pw = (duck ? 1.15 : 1) * P;
    const ph = (duck ? 0.55 : 1) * P;
    const bob = state === "play" && p.y === 0 && !duck ? Math.abs(Math.sin(t * 14)) * P * 0.06 : 0;
    const px = p.x * P - (pw - P) / 2;
    const py = ground - p.y * P - ph - bob;
    ctx.fillStyle = state === "over" ? "#ff6b6b" : "#7ee787";
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, P * 0.18);
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 0, 0, .3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + P * 0.12, py + P * 0.14);
    ctx.lineTo(px + pw / 2, py + ph * 0.5);
    ctx.lineTo(px + pw - P * 0.12, py + P * 0.14);
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle = "#0f1420";
    for (const ex of [0.62, 0.84]) {
      const cx = px + pw * ex;
      const cy = py + ph * 0.45;
      const r = P * 0.07;
      ctx.beginPath();
      if (state === "over") {
        ctx.moveTo(cx - r, cy - r);
        ctx.lineTo(cx + r, cy + r);
        ctx.moveTo(cx + r, cy - r);
        ctx.lineTo(cx - r, cy + r);
        ctx.stroke();
      } else {
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(now: number) {
    step(Math.min(3, (now - last) / (1000 / 60)));
    last = now;
    draw(now);
    hud();
    frame = state === "play" ? requestAnimationFrame(loop) : 0;
  }

  function start() {
    clearTimeout(timer);
    player = { x: player.x, y: 0, vy: 0 };
    things = [];
    speed = 0.14;
    dist = 0;
    coins = 0;
    gap = 6;
    duck = false;
    state = "play";
    root.classList.add("playing");
    play.blur();
    last = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(loop);
  }
  function die(what: string) {
    state = "over";
    const s = score();
    if (s > best) {
      best = s;
      try { localStorage.setItem(KEY, String(best)); } catch {}
    }
    code.textContent = "Connection timed out";
    msg.textContent = `The packet made it ${s} hops before ${what} got it. Best so far: ${best}.`;
    play.textContent = "Try again";
    // A short pause, so a held key doesn't restart straight away.
    timer = window.setTimeout(() => {
      root.classList.remove("playing");
      play.focus();
    }, 500);
  }
  function jump() {
    if (player.y === 0) player.vy = 0.33;
  }

  function keydown(e: KeyboardEvent) {
    if ((e.target as Element).closest?.("a, button, input, textarea")) return;
    if (state !== "play") {
      if (JUMP.includes(e.code) && !root.classList.contains("playing")) {
        e.preventDefault();
        start();
      }
      return;
    }
    if (JUMP.includes(e.code)) { e.preventDefault(); jump(); }
    else if (DUCK.includes(e.code)) { e.preventDefault(); duck = true; }
  }
  function keyup(e: KeyboardEvent) {
    if (DUCK.includes(e.code)) duck = false;
  }
  function down(e: PointerEvent) {
    if (state !== "play") return;
    if (e.clientX - root.getBoundingClientRect().left > W / 2) return jump();
    duck = true;
    duckId = e.pointerId;
  }
  function up(e: PointerEvent) {
    if (e.pointerId === duckId) duck = false;
  }

  const resize = new ResizeObserver(layout);
  resize.observe(root);
  hud();
  play.addEventListener("click", start);
  addEventListener("keydown", keydown);
  addEventListener("keyup", keyup);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    resize.disconnect();
    root.classList.remove("playing");
    play.removeEventListener("click", start);
    removeEventListener("keydown", keydown);
    removeEventListener("keyup", keyup);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
  };
}

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => lostPacket(ref.current!), []);

  return (
    <div className="nf-packet" ref={ref}>
      <style>{css}</style>
      <canvas aria-hidden="true" />
      <header className="bar">
        <a className="home" href={homeHref}>← Home</a>
        <p className="score" aria-hidden="true" />
      </header>
      <section className="card">
        <p className="code">404 · Packet lost</p>
        <h1>{title}</h1>
        <p className="msg">A packet went missing on its way to this page. Help it dodge the firewalls and find its way home.</p>
        <p className="keys"><span className="kb">Space or ↑ to jump, ↓ to duck.</span><span className="touch">Tap the right side to jump, hold the left side to duck.</span></p>
        <div className="actions">
          <button className="play" type="button">Play</button>
          <a className="alt" href={homeHref}>Take me home</a>
        </div>
        <nav className="links" aria-label="Other pages">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>
      </section>
    </div>
  );
}

const css = `
.nf-packet {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: #0f1420;
  color: #e6edf3;
  font: 400 1rem/1.5 ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  box-sizing: border-box;
}
.nf-packet *, .nf-packet *::before, .nf-packet *::after { box-sizing: border-box; }
.nf-packet canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.nf-packet.playing canvas { touch-action: none; }
.nf-packet .bar { position: absolute; z-index: 2; top: 0; right: 0; left: 0; display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.25rem; }
.nf-packet .home { color: #7ee787; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.nf-packet .score { margin: 0; color: #8b95a7; font-size: .875rem; letter-spacing: .08em; }
.nf-packet .card {
  position: absolute;
  z-index: 1;
  top: 40%;
  left: 50%;
  width: min(92%, 34rem);
  padding: 1.6rem 1.6rem 1.4rem;
  border: 1px solid #2a3447;
  border-radius: 14px;
  background: rgba(15, 20, 32, .88);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  text-align: center;
  transform: translate(-50%, -50%);
}
.nf-packet.playing .card { display: none; }
.nf-packet .code { margin: 0; color: #ffb347; font-size: .8rem; letter-spacing: .14em; text-transform: uppercase; }
.nf-packet h1 { margin: .35rem 0 .5rem; color: #fff; font: 800 clamp(1.8rem, 5vw, 2.6rem)/1.1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; letter-spacing: -.02em; }
.nf-packet .msg { margin: 0 0 .8rem; color: #b3bccb; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
.nf-packet .keys { margin: 0 0 1.2rem; color: #8b95a7; font-size: .8rem; }
.nf-packet .keys .touch { display: none; }
@media (hover: none) {
  .nf-packet .keys .kb { display: none; }
  .nf-packet .keys .touch { display: inline; }
}
.nf-packet .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
.nf-packet .play, .nf-packet .alt { padding: .7rem 1.2rem; border-radius: 8px; font: 700 .9375rem/1.2 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
.nf-packet .play { border: 0; background: #7ee787; color: #0f1420; cursor: pointer; }
.nf-packet .alt { border: 1px solid #3a4660; color: #e6edf3; text-decoration: none; }
.nf-packet .links { display: flex; flex-wrap: wrap; justify-content: center; gap: .25rem 1rem; margin-top: 1.1rem; font-size: .8rem; }
.nf-packet .links a { color: #8b95a7; text-decoration: underline; text-underline-offset: 3px; }
.nf-packet a:focus-visible, .nf-packet button:focus-visible { outline: 2px solid #ffb347; outline-offset: 3px; }
`;
