"use client";

import { useEffect, useRef } from "react";

type Props = {
  homeHref?: string;
  /** What the particles spell. Keep it short. */
  text?: string;
  title?: string;
  message?: string;
};

export default function NotFound({
  homeHref = "/",
  text = "404",
  title = "Page not found",
  message = "Whatever was here turned to dust. Move through it, or click to scatter it.",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => dust(canvasRef.current!, text), [text]);

  return (
    <div className="nf-dust">
      <style>{css}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      <main>
        <h1>{title}</h1>
        <p>{message}</p>
        <a href={homeHref}>
          Back to home <span aria-hidden="true">→</span>
        </a>
      </main>
    </div>
  );
}

type Particle = {
  x: number; y: number; vx: number; vy: number; hx: number; hy: number;
  size: number; alpha: number; phase: number;
};

function dust(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: -1e4, y: -1e4 };
  let particles: Particle[] = [];
  let width = 0, height = 0, radius = 0, frame = 0;

  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = Math.max(70, Math.min(width, height) * 0.14);

    // Draw the text off-screen and keep the pixels it covers.
    const off = document.createElement("canvas");
    off.width = width;
    off.height = height;
    const o = off.getContext("2d", { willReadFrequently: true })!;
    const size = Math.min(width * 0.36 * (3 / Math.max(3, text.length)), height * 0.52);
    o.font = `800 ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.fillText(text, width / 2, height * 0.42);
    const data = o.getImageData(0, 0, width, height).data;

    let filled = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++;
    const target = width < 640 ? 1600 : 3800;
    const gap = Math.max(2, Math.round(Math.sqrt(filled / target)));

    const homes: [number, number][] = [];
    for (let y = 0; y < height; y += gap) {
      for (let x = 0; x < width; x += gap) {
        if (data[(y * width + x) * 4 + 3] > 128) homes.push([x, y]);
      }
    }

    // Reuse existing particles so a resize doesn't restart the intro.
    particles = homes.map(([hx, hy], i) => {
      const p = particles[i] || {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        hx: 0,
        hy: 0,
        size: 0.8 + Math.random() * 1.6,
        alpha: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      };
      p.hx = hx + (Math.random() - 0.5) * gap;
      p.hy = hy + (Math.random() - 0.5) * gap;
      if (reduced) { p.x = p.hx; p.y = p.hy; }
      return p;
    });
    if (reduced) draw(0);
  }

  function step() {
    const r2 = radius * radius;
    for (const p of particles) {
      p.vx += (p.hx - p.x) * 0.012;
      p.vy += (p.hy - p.y) * 0.012;
      const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < r2) {
        const d = Math.sqrt(d2) || 1, f = (1 - d / radius) * 2.2;
        p.vx += (dx / d) * f - (dy / d) * f * 0.6; // push away + swirl
        p.vy += (dy / d) * f + (dx / d) * f * 0.6;
      }
      p.vx += (Math.random() - 0.5) * 0.12;
      p.vy += (Math.random() - 0.5) * 0.12;
      p.vx *= 0.9;
      p.vy *= 0.9;
      p.x += p.vx;
      p.y += p.vy;
    }
  }

  function draw(t: number) {
    if (reduced) ctx.clearRect(0, 0, width, height);
    else {
      ctx.globalCompositeOperation = "destination-out"; // fade the last frame = soft trails
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.globalCompositeOperation = "lighter";
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? "#ffb35c" : "#ffeedd"; // fast particles burn orange
      for (const p of particles) {
        const fast = p.vx * p.vx + p.vy * p.vy > 4;
        if (fast !== !!pass) continue;
        ctx.globalAlpha = p.alpha * (0.75 + 0.25 * Math.sin(t * 0.002 + p.phase));
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  function loop(t: number) {
    step();
    draw(t);
    frame = requestAnimationFrame(loop);
  }

  function move(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  }
  function leave() { pointer.x = pointer.y = -1e4; }
  function lift(e: PointerEvent) { if (e.pointerType !== "mouse") leave(); } // fingers don't hover
  function scatter(e: PointerEvent) {
    if (reduced || (e.target as Element).closest?.("a, button")) return;
    for (const p of particles) {
      const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy) || 1;
      const force = 10 + Math.random() * 16;
      p.vx += (dx / d) * force + (Math.random() - 0.5) * 6;
      p.vy += (dy / d) * force + (Math.random() - 0.5) * 6;
    }
  }

  const resize = new ResizeObserver(() => layout());
  resize.observe(canvas); // also runs the first layout
  if (!reduced) {
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    window.addEventListener("pointerdown", scatter);
    window.addEventListener("pointerup", lift);
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    frame = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", move);
    window.removeEventListener("pointerdown", scatter);
    window.removeEventListener("pointerup", lift);
    document.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
  };
}

const css = `
.nf-dust {
  position: relative;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 40%, #1d1712 0%, #0b0a09 65%);
  color: #f3ece4;
  font: 400 1rem/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.nf-dust canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
.nf-dust main {
  position: absolute;
  left: 50%;
  bottom: clamp(1.5rem, 8vh, 4.5rem);
  width: min(32rem, calc(100% - 2.5rem));
  transform: translateX(-50%);
  text-align: center;
  pointer-events: none;
}
.nf-dust h1 { margin: 0; font-size: 1.125rem; font-weight: 600; letter-spacing: .01em; }
.nf-dust p { margin: .35rem 0 1.25rem; color: #a39b92; font-size: .9375rem; }
.nf-dust a {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  height: 2.75rem;
  padding: 0 1.25rem;
  border: 1px solid rgba(255, 220, 180, .22);
  border-radius: 999px;
  color: #f3ece4;
  font-size: .9375rem;
  font-weight: 500;
  text-decoration: none;
  background: rgba(255, 220, 180, .06);
  backdrop-filter: blur(6px);
  transition: background-color .2s, border-color .2s;
}
.nf-dust a:hover { background: rgba(255, 220, 180, .12); border-color: rgba(255, 220, 180, .4); }
.nf-dust a:focus-visible { outline: 2px solid #ffb35c; outline-offset: 3px; }
`;
