"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** One box on the shelf per link. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// The torch follows the pointer, and jumps to whatever gets keyboard focus.
function lightsOut(root: HTMLElement) {
  const button = root.querySelector(".switch")!;
  const aim = (x: number, y: number) => {
    const r = root.getBoundingClientRect();
    root.style.setProperty("--x", `${x - r.left}px`);
    root.style.setProperty("--y", `${y - r.top}px`);
  };
  const move = (e: PointerEvent) => aim(e.clientX, e.clientY);
  const focus = (e: FocusEvent) => {
    const r = (e.target as Element).getBoundingClientRect();
    aim(r.left + r.width / 2, r.top + r.height / 2);
  };
  const toggle = () => button.setAttribute("aria-pressed", String(root.classList.toggle("on")));
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerdown", move);
  root.addEventListener("focusin", focus);
  button.addEventListener("click", toggle);
  return () => {
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerdown", move);
    root.removeEventListener("focusin", focus);
    button.removeEventListener("click", toggle);
  };
}

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => lightsOut(ref.current!), []);

  return (
    <div className="nf-lights" ref={ref}>
      <style>{css}</style>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="nf-lights-chalk"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
      </svg>

      <div className="room">
        <span className="bulb" aria-hidden="true" />
        <p className="chalk" aria-hidden="true">404</p>
        <p className="note" aria-hidden="true">way out →</p>
        <nav className="shelf" aria-label="Boxes on the shelf">
          {links.map((link) => (
            <a key={link.href} className="box" href={link.href}><span>{link.label}</span></a>
          ))}
        </nav>
        <a className="door" href={homeHref} aria-label="The door: back home" />
        <svg className="cat" viewBox="0 0 100 100" aria-hidden="true">
          <path className="tail" d="M68 94 C90 92 96 74 86 64" />
          <path d="M30 99 C22 70 30 50 50 48 C70 50 78 70 70 99 Z" />
          <circle cx="50" cy="37" r="17" />
          <polygon points="36,28 33,9 46,22" />
          <polygon points="64,28 67,9 54,22" />
        </svg>
      </div>

      <svg className="cat eyes" viewBox="0 0 100 100" aria-hidden="true">
        <g><ellipse cx="43" cy="37" rx="3.4" ry="2.6" /><ellipse className="pupil" cx="43" cy="37" rx=".9" ry="2.2" /></g>
        <g><ellipse cx="57" cy="37" rx="3.4" ry="2.6" /><ellipse className="pupil" cx="57" cy="37" rx=".9" ry="2.2" /></g>
      </svg>

      <a className="exit" href={homeHref}>EXIT<small>back home</small></a>
      <button className="switch" type="button" aria-pressed="false"><span className="plate" />Lights</button>

      <div className="caption">
        <h1>{title}</h1>
        <p><span className="mouse">It&apos;s dark in here. Move the torch around, or hit the lights.</span><span className="touch">It&apos;s dark in here. Drag to look around, or hit the lights.</span></p>
      </div>
    </div>
  );
}

const css = `
@property --nf-lights-r { syntax: "<length>"; inherits: true; initial-value: 170px; }
.nf-lights {
  --x: 50%;
  --y: 26%;
  --nf-lights-r: clamp(120px, 24vmin, 230px);
  --floor: 17%;
  --door-w: clamp(84px, 19vmin, 170px);
  position: relative;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: hidden;
  background: #08080a;
  color: #8d9198;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  touch-action: none;
  transition: --nf-lights-r .8s cubic-bezier(.5, 0, .75, 0);
  box-sizing: border-box;
}
.nf-lights *, .nf-lights *::before, .nf-lights *::after { box-sizing: border-box; }
.nf-lights.on { --nf-lights-r: 160vmax; transition-timing-function: cubic-bezier(.25, 1, .5, 1); }

/* The room: only visible where the torch points */
.nf-lights .room {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle var(--nf-lights-r) at var(--x) var(--y), rgba(255, 214, 150, .16), transparent 70%),
    linear-gradient(180deg, transparent calc(100% - var(--floor)), #2c241d 0),
    repeating-linear-gradient(90deg, transparent 0 calc(25% - 2px), rgba(0, 0, 0, .18) calc(25% - 2px) 25%) 0 100% / 100% var(--floor) no-repeat,
    linear-gradient(180deg, #4f535a, #5d6168 60%, #3c3f44);
  mask-image: radial-gradient(circle var(--nf-lights-r) at var(--x) var(--y), #000 30%, rgba(0, 0, 0, .55) 62%, transparent 100%);
  animation: nf-lights-flicker 1.3s steps(1) both;
}
@keyframes nf-lights-flicker { 0% { opacity: 0; } 18% { opacity: 1; } 26% { opacity: .15; } 34% { opacity: 1; } 42% { opacity: .3; } 50% { opacity: 1; } }

.nf-lights .bulb { position: absolute; top: 0; left: 50%; width: 2px; height: 9%; background: #222; }
.nf-lights .bulb::after { content: ""; position: absolute; bottom: -18px; left: -10px; width: 22px; height: 26px; border-radius: 50% 50% 45% 45%; background: #8a8577; transition: background .4s, box-shadow .4s; }
.nf-lights.on .bulb::after { background: #fff6d8; box-shadow: 0 0 40px 14px rgba(255, 228, 160, .55); }

.nf-lights .chalk {
  position: absolute;
  top: 12%;
  left: 50%;
  margin: 0;
  color: rgba(240, 240, 232, .85);
  font: 400 clamp(4.5rem, 17vmin, 10rem)/1 "Chalkboard SE", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive;
  filter: url(#nf-lights-chalk);
  transform: translateX(-50%) rotate(-4deg);
  user-select: none;
}
.nf-lights .note {
  position: absolute;
  right: calc(7% + var(--door-w) + 3%);
  bottom: calc(var(--floor) + var(--door-w) * 1.6);
  margin: 0;
  color: rgba(240, 240, 232, .75);
  font: 400 clamp(.95rem, 2.6vmin, 1.4rem)/1.2 "Chalkboard SE", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive;
  filter: url(#nf-lights-chalk);
  transform: rotate(-3deg);
}

/* Shelf of boxes: one box per link */
.nf-lights .shelf {
  --row: clamp(62px, 12vmin, 104px);
  position: absolute;
  left: 6%;
  bottom: var(--floor);
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: var(--row);
  align-items: end;
  gap: 0 8%;
  width: clamp(150px, 34vmin, 320px);
  padding: 0 6% 10px;
  border-inline: 8px solid #3a2a1c;
  background: repeating-linear-gradient(180deg, transparent 0 calc(var(--row) - 9px), #5a4129 calc(var(--row) - 9px) var(--row));
}
.nf-lights .box {
  display: grid;
  place-items: center;
  height: 74%;
  margin-bottom: 9px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent 44%, rgba(255, 255, 255, .16) 44% 56%, transparent 56%), #a87a49;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .25), inset 0 -6px 0 rgba(0, 0, 0, .12);
  color: #1d140c;
  text-decoration: none;
}
.nf-lights .box span {
  padding: .1rem .35rem;
  background: #ece4d2;
  font: 700 clamp(.6rem, 1.8vmin, .9rem)/1.2 "Marker Felt", "Comic Sans MS", cursive;
  letter-spacing: .04em;
  text-transform: uppercase;
  transform: rotate(-2deg);
}
.nf-lights .box:hover span { background: #fff; }

/* The way out */
.nf-lights .door {
  position: absolute;
  right: 7%;
  bottom: var(--floor);
  width: var(--door-w);
  height: calc(var(--door-w) * 2.1);
  border: 6px solid #2a1d13;
  border-bottom: 0;
  background:
    radial-gradient(circle at 82% 52%, #c9a64a 0 4%, transparent 4.5%),
    linear-gradient(transparent 8%, rgba(0, 0, 0, .18) 8% 9%, transparent 9% 45%, rgba(0, 0, 0, .18) 45% 46%, transparent 46% 90%, rgba(0, 0, 0, .18) 90% 91%, transparent 91%),
    linear-gradient(90deg, #6b4a2e, #7d5737);
}
.nf-lights .exit {
  position: absolute;
  z-index: 2;
  right: 7%;
  bottom: calc(var(--floor) + var(--door-w) * 2.1 + 14px);
  width: var(--door-w);
  padding: .3rem .4rem .35rem;
  border: 2px solid #0b3a1d;
  border-radius: 3px;
  background: #0d5a2c;
  box-shadow: 0 0 28px 4px rgba(40, 255, 130, .35);
  color: #dcffe9;
  text-align: center;
  text-decoration: none;
  text-shadow: 0 0 6px rgba(140, 255, 190, .9);
  font: 800 clamp(.95rem, 2.8vmin, 1.4rem)/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: .14em;
}
.nf-lights .exit small { display: block; margin-top: .2rem; font-size: .55em; font-weight: 600; letter-spacing: .08em; }

/* The cat: body lives in the dark, eyes glow on top */
.nf-lights .cat { position: absolute; right: calc(7% + var(--door-w) + 5%); bottom: var(--floor); width: clamp(60px, 11vmin, 110px); height: auto; }
.nf-lights .cat path, .nf-lights .cat circle, .nf-lights .cat polygon { fill: #17171b; }
.nf-lights .cat .tail { fill: none; stroke: #17171b; stroke-width: 6; stroke-linecap: round; }
.nf-lights .eyes { z-index: 1; filter: drop-shadow(0 0 3px #d9f25a); }
.nf-lights .eyes ellipse { fill: #e6ff74; }
.nf-lights .eyes .pupil { fill: #10100c; }
.nf-lights .eyes g { transform-box: fill-box; transform-origin: center; animation: nf-lights-blink 5s infinite; }
@keyframes nf-lights-blink { 0%, 93%, 100% { transform: none; } 95% { transform: scaleY(.1); } }

/* Always visible: switch, caption */
.nf-lights .switch {
  position: absolute;
  z-index: 2;
  top: 1.25rem;
  right: 1.25rem;
  display: grid;
  justify-items: center;
  gap: .4rem;
  padding: 0;
  border: 0;
  background: none;
  color: #9fe3b8;
  font: 600 .6875rem/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: .12em;
  text-transform: uppercase;
  cursor: pointer;
}
.nf-lights .plate { position: relative; width: 2.4rem; height: 3.6rem; border-radius: 6px; background: #1c1d20; box-shadow: 0 0 0 1px rgba(160, 255, 190, .35), 0 0 14px rgba(120, 255, 170, .22); }
.nf-lights .plate::after { content: ""; position: absolute; left: 50%; top: 58%; width: .8rem; height: 1.3rem; border-radius: 3px; background: linear-gradient(#3a3c41, #26272b); transform: translate(-50%, -50%); transition: top .15s; }
.nf-lights.on .plate::after { top: 42%; background: linear-gradient(#f0f0ec, #b9bab6); }
.nf-lights .caption { position: absolute; z-index: 2; left: 50%; bottom: max(1rem, calc(var(--floor) / 2 - 2.2rem)); width: min(92%, 30rem); transform: translateX(-50%); text-align: center; pointer-events: none; }
.nf-lights h1 { margin: 0; color: #c9ccd1; font-size: 1.05rem; font-weight: 600; letter-spacing: .02em; }
.nf-lights .caption p { margin: .2rem 0 0; font-size: .875rem; }
.nf-lights .touch { display: none; }
@media (hover: none) { .nf-lights .mouse { display: none; } .nf-lights .touch { display: inline; } }

.nf-lights a:focus-visible, .nf-lights .switch:focus-visible { outline: 2px solid #9fe3b8; outline-offset: 4px; }
@media (prefers-reduced-motion: reduce) {
  .nf-lights, .nf-lights.on { transition: none; }
  .nf-lights .room, .nf-lights .eyes g { animation: none; }
}
`;
