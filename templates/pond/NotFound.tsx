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

// A night scene is painted once on a 2D canvas, then a WebGL2 shader bends
// it through a ripple height-field that runs on the CPU. No WebGL2, or
// reduced motion: the still scene is drawn straight to the canvas.
function pond(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const boat = root.querySelector(".boat")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = document.createElement("canvas");
  const gl = reduced ? null : canvas.getContext("webgl2");
  const prog = gl && gl.createProgram();
  let W = 0;
  let H = 0;
  let gw = 0;
  let gh = 0;
  let cell = 4;
  let cur = new Float32Array(0);
  let nxt = new Float32Array(0);
  let frame = 0;
  let rain = 0;
  let wake = 0;
  let lastDrop = { x: -99, y: -99 };

  function paint(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const s = Math.min(w, h);
    const moon = { x: w * 0.72, y: h * 0.3, r: s * 0.07 };
    const sky = ctx.createRadialGradient(moon.x, moon.y, 0, moon.x, moon.y, Math.hypot(w, h));
    sky.addColorStop(0, "#18304f");
    sky.addColorStop(0.35, "#0b1a2e");
    sky.addColorStop(1, "#04080f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = `rgba(220, 230, 255, ${0.2 + rand() * 0.6})`;
      ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
    }
    ctx.save();
    ctx.shadowColor = "rgba(245, 241, 220, .8)";
    ctx.shadowBlur = s * 0.08;
    ctx.fillStyle = "#f5f1dc";
    ctx.beginPath();
    ctx.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The 404 is a reflection, so it's upside down.
    ctx.save();
    ctx.translate(w * 0.42, h * 0.58);
    ctx.scale(1, -1);
    ctx.fillStyle = "rgba(170, 195, 255, .13)";
    ctx.font = `italic 700 ${s * 0.34}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("404", 0, 0);
    ctx.restore();
    for (const [px, py, pr, rot] of [[0.12, 0.42, 0.06, 0.4], [0.86, 0.62, 0.08, 2.1], [0.24, 0.86, 0.07, 4], [0.64, 0.9, 0.05, 1.2]]) {
      const x = px * w;
      const y = py * h;
      const r = pr * s;
      ctx.fillStyle = "#1d4a37";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, r, rot + 0.35, rot + Math.PI * 2 - 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2c6b50";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 1; k < 6; k++) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(rot + k * 1.05) * r * 0.85, y + Math.sin(rot + k * 1.05) * r * 0.85);
      }
      ctx.stroke();
    }
  }

  if (gl && prog) {
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, `#version 300 es
      in vec2 p;
      out vec2 uv;
      void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      in vec2 uv;
      uniform sampler2D scene;
      uniform sampler2D height;
      uniform vec2 texel;
      out vec4 o;
      void main() {
        float l = texture(height, uv - vec2(texel.x, 0.)).r;
        float r = texture(height, uv + vec2(texel.x, 0.)).r;
        float u = texture(height, uv - vec2(0., texel.y)).r;
        float d = texture(height, uv + vec2(0., texel.y)).r;
        vec2 g = vec2(r - l, d - u);
        vec3 n = normalize(vec3(-g * 5., 1.));
        vec3 c = texture(scene, uv + g * .03).rgb;
        float spec = pow(max(dot(n, normalize(vec3(.45, -.4, 1.))), 0.), 80.);
        o = vec4(c + spec * vec3(.75, .78, .9), 1.);
      }`));
    gl.bindAttribLocation(prog, 0, "p");
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = (unit: number, name: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(prog, name), unit);
    };
    texture(0, "scene");
    texture(1, "height");
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const box = root.getBoundingClientRect();
    W = box.width;
    H = box.height;
    canvas.width = scene.width = W * dpr;
    canvas.height = scene.height = H * dpr;
    const sctx = (gl ? scene : canvas).getContext("2d")!;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(sctx, W, H);
    if (!gl || !prog) return;
    // ponytail: about 160k cells keeps the CPU sim cheap; move it to a shader if screens outgrow that.
    cell = Math.max(4, Math.sqrt((W * H) / 160000));
    gw = Math.ceil(W / cell);
    gh = Math.ceil(H / cell);
    cur = new Float32Array(gw * gh);
    nxt = new Float32Array(gw * gh);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, gw, gh, 0, gl.RED, gl.FLOAT, cur);
    gl.uniform2f(gl.getUniformLocation(prog, "texel"), 1 / gw, 1 / gh);
  }

  function drop(px: number, py: number, radius: number, strength: number) {
    const cx = px / cell;
    const cy = py / cell;
    for (let y = Math.max(1, Math.floor(cy - radius)); y <= Math.min(gh - 2, cy + radius); y++) {
      for (let x = Math.max(1, Math.floor(cx - radius)); x <= Math.min(gw - 2, cx + radius); x++) {
        const d = Math.hypot(x - cx, y - cy) / radius;
        if (d < 1) cur[y * gw + x] += strength * (Math.cos(d * Math.PI) + 1) * 0.5;
      }
    }
  }

  function loop(now: number) {
    if (!gl) return;
    if (now > rain) {
      drop(Math.random() * W, Math.random() * H, 2, 0.6);
      rain = now + 250 + Math.random() * 600;
    }
    if (now > wake) {
      // The boat leaves a little wake behind it.
      const b = boat.getBoundingClientRect();
      const box = root.getBoundingClientRect();
      drop(b.left - box.left + b.width / 2, b.top - box.top + b.height * 0.55, 3, 0.25);
      wake = now + 350;
    }
    for (let y = 1; y < gh - 1; y++) {
      for (let x = 1; x < gw - 1; x++) {
        const i = y * gw + x;
        nxt[i] = ((cur[i - 1] + cur[i + 1] + cur[i - gw] + cur[i + gw]) * 0.5 - nxt[i]) * 0.985;
      }
    }
    [cur, nxt] = [nxt, cur];
    gl.activeTexture(gl.TEXTURE1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RED, gl.FLOAT, cur);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(loop);
  }

  function move(e: PointerEvent) {
    const box = root.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    const big = e.type === "pointerdown";
    if (!big && Math.hypot(x - lastDrop.x, y - lastDrop.y) < 8) return;
    lastDrop = { x, y };
    drop(x, y, big ? 5 : 2.5, big ? 1.6 : 0.3);
  }

  const resize = new ResizeObserver(layout);
  layout(); // before the first frame, which needs the textures sized
  resize.observe(root);
  if (gl) {
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerdown", move);
    frame = requestAnimationFrame(loop);
  }
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", move);
  };
}

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => pond(ref.current!), []);

  return (
    <div className="nf-pond" ref={ref}>
      <style>{css}</style>
      <canvas aria-hidden="true" />
      <header className="text">
        <h1>{title}</h1>
        <p>Whatever was here sank without a ripple. Touch the water, or catch the paper boat home.</p>
      </header>
      <a className="boat" href={homeHref}>
        <svg viewBox="0 0 100 60" aria-hidden="true">
          <path d="M4 32h92L78 54H22z" fill="#e9e3cc" />
          <path d="M30 32 50 3v29z" fill="#f5f1dc" />
          <path d="M50 3l20 29H50z" fill="#d6cfb5" />
        </svg>
        <span>Home</span>
      </a>
      <nav className="links" aria-label="Other pages">
        {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>
    </div>
  );
}

const css = `
.nf-pond {
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: #050b16;
  color: #e8ecf4;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
}
.nf-pond *, .nf-pond *::before, .nf-pond *::after { box-sizing: border-box; }
.nf-pond canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.nf-pond .text { position: absolute; z-index: 1; top: clamp(2rem, 9vh, 5rem); left: 50%; width: min(90%, 32rem); transform: translateX(-50%); text-align: center; text-shadow: 0 2px 12px rgba(0, 0, 0, .6); pointer-events: none; }
.nf-pond h1 { margin: 0; color: #fff; font: 400 clamp(2rem, 6vw, 3.4rem)/1.05 Georgia, "Times New Roman", serif; letter-spacing: -.01em; }
.nf-pond .text p { margin: .7rem 0 0; color: #b9c3d6; }
.nf-pond .boat {
  position: absolute;
  z-index: 2;
  top: 66%;
  left: 10%;
  display: grid;
  justify-items: center;
  gap: .2rem;
  color: #f5f1dc;
  font-weight: 600;
  font-size: .875rem;
  text-decoration: none;
  animation: nf-pond-drift 34s ease-in-out infinite alternate;
}
.nf-pond .boat svg { width: clamp(64px, 10vmin, 104px); filter: drop-shadow(0 8px 8px rgba(0, 0, 0, .45)); animation: nf-pond-bob 3.4s ease-in-out infinite; }
.nf-pond .boat span { text-decoration: underline; text-underline-offset: 3px; }
.nf-pond .boat:hover, .nf-pond .boat:focus-visible, .nf-pond .boat:hover svg, .nf-pond .boat:focus-visible svg { animation-play-state: paused; }
@keyframes nf-pond-drift { to { left: calc(90% - clamp(64px, 10vmin, 104px)); } }
@keyframes nf-pond-bob { 50% { transform: translateY(5px) rotate(-3deg); } }
.nf-pond .links { position: absolute; z-index: 1; right: 0; bottom: clamp(1rem, 4vh, 2rem); left: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: .25rem 1.2rem; font-size: .875rem; }
.nf-pond .links a { color: #b9c3d6; text-decoration: underline; text-underline-offset: 3px; }
.nf-pond a:focus-visible { outline: 2px solid #f5f1dc; outline-offset: 4px; border-radius: 4px; }
@media (prefers-reduced-motion: reduce) {
  .nf-pond .boat, .nf-pond .boat svg { animation: none; }
}
`;
