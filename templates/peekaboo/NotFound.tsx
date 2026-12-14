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

// The blob's eyes follow the pointer (or the last tap). Poke it and it jumps,
// giggles and points its arm at the Home button. Leave it alone and it dozes off.
function peekaboo(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const buddy = root.querySelector<HTMLButtonElement>(".buddy")!;
  const home = root.querySelector<HTMLAnchorElement>(".home")!;
  const say = root.querySelector<HTMLElement>(".say")!;
  const rot = root.querySelector<SVGGElement>(".arm .rot")!;
  const pivot = root.querySelector<SVGCircleElement>(".pivot")!;
  const eyes = [...root.querySelectorAll(".eye")].map((g) => ({ ball: g.querySelector(".ball")!, pupil: g.querySelector<SVGGElement>(".pupil")! }));
  let px = innerWidth / 2;
  let py = 0;
  let frame = 0;
  let idle = 0;
  let blink = 0;
  let unblink = 0;
  let unpoke = 0;

  function look() {
    frame = 0;
    for (const { ball, pupil } of eyes) {
      const r = ball.getBoundingClientRect();
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = (Math.min(1, d / 140) * 7) / d; // pupils move up to 7 units
      pupil.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    }
  }

  function wake() {
    root.classList.remove("asleep");
    clearTimeout(idle);
    idle = window.setTimeout(() => root.classList.add("asleep"), 9000);
  }

  function aim(e: PointerEvent) {
    px = e.clientX;
    py = e.clientY;
    wake();
    if (!frame) frame = requestAnimationFrame(look);
  }

  function nextBlink() {
    blink = window.setTimeout(() => {
      root.classList.add("blink");
      unblink = window.setTimeout(() => root.classList.remove("blink"), 140);
      nextBlink();
    }, 2400 + Math.random() * 3600);
  }

  function poke() {
    wake();
    const p = pivot.getBoundingClientRect();
    const h = home.getBoundingClientRect();
    const angle = Math.atan2(h.top + h.height / 2 - p.top, h.left + h.width / 2 - p.left);
    root.classList.remove("poked");
    void root.offsetWidth; // restart the squash
    root.classList.add("poked");
    rot.style.transform = `rotate(${(angle * 180) / Math.PI}deg)`;
    say.textContent = "Hee! Home is that way.";
    home.classList.remove("nudge");
    void home.offsetWidth;
    home.classList.add("nudge");
    clearTimeout(unpoke);
    unpoke = window.setTimeout(() => {
      root.classList.remove("poked");
      rot.style.transform = "";
      say.textContent = "";
    }, 2800);
  }

  look();
  wake();
  if (!reduced) nextBlink();
  buddy.addEventListener("click", poke);
  addEventListener("pointermove", aim);
  addEventListener("pointerdown", aim);
  addEventListener("keydown", wake);
  return () => {
    cancelAnimationFrame(frame);
    [idle, blink, unblink, unpoke].forEach(clearTimeout);
    buddy.removeEventListener("click", poke);
    removeEventListener("pointermove", aim);
    removeEventListener("pointerdown", aim);
    removeEventListener("keydown", wake);
  };
}

export default function NotFound({ homeHref = "/", title = "Oh! You found me.", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => peekaboo(ref.current!), []);

  return (
    <div className="nf-peek" ref={ref}>
      <style>{css}</style>
      <main className="wrap">
        <div className="stage">
          <button className="buddy" type="button" aria-label="Poke the blob">
            <svg viewBox="0 0 200 180" aria-hidden="true">
              <defs>
                <radialGradient id="nf-peek-skin" gradientUnits="userSpaceOnUse" cx="70" cy="50" r="170">
                  <stop offset="0" stopColor="#ffc2ac" />
                  <stop offset=".55" stopColor="#ff8a65" />
                  <stop offset="1" stopColor="#e8603e" />
                </radialGradient>
              </defs>
              <path d="M100 8C162 8 192 58 192 108C192 158 152 180 100 180C48 180 8 158 8 108C8 58 38 8 100 8Z" fill="url(#nf-peek-skin)" />
              <ellipse cx="66" cy="42" rx="24" ry="12" fill="#fff" opacity=".35" transform="rotate(-28 66 42)" />
              {[72, 128].map((x) => (
                <g className="eye" key={x}>
                  <ellipse className="ball" cx={x} cy="88" rx="17" ry="20" fill="#fff" />
                  <g className="pupil"><circle cx={x} cy="90" r="8.5" fill="#2b1a17" /><circle cx={x + 3} cy="86" r="2.6" fill="#fff" /></g>
                  <ellipse className="lid" cx={x} cy="88" rx="18" ry="21" fill="url(#nf-peek-skin)" />
                  <path className="shut" d={`M${x - 14} 92Q${x} 102 ${x + 14} 92`} fill="none" stroke="#2b1a17" strokeWidth="4" strokeLinecap="round" />
                </g>
              ))}
              <ellipse cx="46" cy="118" rx="13" ry="7" fill="#ff4f7b" opacity=".35" />
              <ellipse cx="154" cy="118" rx="13" ry="7" fill="#ff4f7b" opacity=".35" />
              <path className="mouth-smile" d="M88 120Q100 132 112 120" fill="none" stroke="#2b1a17" strokeWidth="4.5" strokeLinecap="round" />
              <path className="mouth-open" d="M86 117Q100 146 114 117Z" fill="#2b1a17" />
              <g className="arm" transform="translate(184 118)">
                <circle className="pivot" r=".5" fill="none" />
                <g className="rot">
                  <path d="M0 0H52" stroke="#d9532f" strokeWidth="15" strokeLinecap="round" />
                  <circle cx="56" cy="0" r="11" fill="#ffa384" stroke="#d9532f" strokeWidth="3" />
                  <path d="M64 0H78" stroke="#d9532f" strokeWidth="7" strokeLinecap="round" />
                </g>
              </g>
            </svg>
          </button>
          <div className="digits" aria-hidden="true">404</div>
          <span className="hand l" aria-hidden="true" />
          <span className="hand r" aria-hidden="true" />
          <span className="zzz" aria-hidden="true">z</span>
          <p className="say" aria-live="polite" />
        </div>
        <h1>{title}</h1>
        <p className="lede">But not the page you wanted. It isn&apos;t here, it never was. Poke me and I&apos;ll point you home.</p>
        <a className="home" href={homeHref}>Take me home</a>
        <nav className="links" aria-label="Other pages">
          {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
      </main>
    </div>
  );
}

const css = `
.nf-peek {
  --clay: #ff8a65;
  --ink: #3a2622;
  --F: clamp(6.5rem, 30vw, 15rem);
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1.5rem, 5vw, 3rem) 1rem;
  background:
    radial-gradient(ellipse at 20% 0%, #ffe8d6 0%, transparent 55%),
    radial-gradient(ellipse at 90% 100%, #e6dcff 0%, transparent 60%),
    #f9e3e6;
  color: var(--ink);
  font: 400 1rem/1.5 ui-rounded, "SF Pro Rounded", "Nunito", "Segoe UI", system-ui, sans-serif;
  text-align: center;
  box-sizing: border-box;
  overflow: hidden;
}
.nf-peek *, .nf-peek *::before, .nf-peek *::after { box-sizing: border-box; }
.nf-peek .wrap { display: flex; flex-direction: column; align-items: center; max-width: 34rem; }

/* The stage: the blob hides behind a clay "404" */
.nf-peek .stage { position: relative; margin-top: calc(var(--F) * .5); }
.nf-peek .digits {
  position: relative;
  z-index: 1;
  font: 900 var(--F)/.8 "Arial Rounded MT Bold", ui-rounded, "Nunito", "Trebuchet MS", system-ui, sans-serif;
  letter-spacing: -.04em;
  color: #ffd2a6;
  text-shadow:
    0 .015em 0 #f6bd88, 0 .03em 0 #eeac74, 0 .045em 0 #e39c62, 0 .06em 0 #d68c53,
    0 .12em .12em rgba(130, 60, 30, .25);
  -webkit-user-select: none;
  user-select: none;
  pointer-events: none;
}
.nf-peek .buddy {
  position: absolute;
  left: 50%;
  bottom: 80%;
  z-index: 0;
  width: calc(var(--F) * .7);
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 45%;
  background: none;
  cursor: pointer;
  transform: translate(-50%, 0);
  transition: transform .45s cubic-bezier(.3, 1.5, .5, 1);
  transition: transform .7s linear(0, .58 9%, 1.05 18%, 1.13 23%, 1.07 29%, .98 37%, 1.01 49%, 1);
  animation: nf-peek-in 1.1s .3s linear(0, .58 9%, 1.05 18%, 1.13 23%, 1.07 29%, .98 37%, 1.01 49%, 1) backwards;
  -webkit-tap-highlight-color: transparent;
}
.nf-peek .buddy svg { display: block; width: 100%; height: auto; overflow: visible; transform-origin: 50% 100%; }
.nf-peek .buddy:focus-visible { outline: 3px solid var(--ink); outline-offset: 6px; }
@keyframes nf-peek-in { from { transform: translate(-50%, 60%); } }
.nf-peek .hand {
  position: absolute;
  top: calc(var(--F) * .01);
  z-index: 2;
  width: calc(var(--F) * .15);
  height: calc(var(--F) * .09);
  border-radius: 50%;
  background: radial-gradient(ellipse at 40% 30%, #ffb59c, var(--clay) 70%);
  box-shadow: inset 0 -3px 0 rgba(170, 60, 30, .25);
  transition: opacity .2s, transform .3s;
  animation: nf-peek-hand .5s 1s backwards;
}
.nf-peek .hand.l { left: calc(50% - var(--F) * .28); transform: rotate(-12deg); }
.nf-peek .hand.r { left: calc(50% + var(--F) * .13); transform: rotate(12deg); }
@keyframes nf-peek-hand { from { opacity: 0; } }

/* Eyes, lids, arm (SVG parts) */
.nf-peek .pupil { transition: transform .08s linear; }
.nf-peek .lid { transform-box: fill-box; transform-origin: 50% 0; transform: scaleY(0); transition: transform .12s; }
.nf-peek.blink .lid, .nf-peek.asleep .lid { transform: scaleY(1); }
.nf-peek .shut { opacity: 0; transition: opacity .12s; }
.nf-peek.blink .shut, .nf-peek.asleep .shut { opacity: 1; }
.nf-peek .mouth-open { opacity: 0; }
.nf-peek .arm { opacity: 0; transition: opacity .15s; }
.nf-peek .arm .rot { transform: rotate(-70deg); transition: transform .4s cubic-bezier(.3, 1.6, .5, 1); transition: transform .8s linear(0, .58 9%, 1.05 18%, 1.13 23%, 1.07 29%, .98 37%, 1.01 49%, 1); }

/* Poked: jumps up, giggles, lets go and points home */
.nf-peek.poked .buddy { transform: translate(-50%, -24%); }
.nf-peek.poked .buddy svg { animation: nf-peek-squash .55s ease-out; }
.nf-peek.poked .hand { opacity: 0; }
.nf-peek.poked .arm { opacity: 1; }
.nf-peek.poked .mouth-open { opacity: 1; }
.nf-peek.poked .mouth-smile { opacity: 0; }
@keyframes nf-peek-squash { 0% { transform: scale(1.14, .84); } 45% { transform: scale(.94, 1.07); } 100% { transform: none; } }

/* Asleep: sinks a little, snores */
.nf-peek.asleep .buddy { transform: translate(-50%, 12%); }
.nf-peek .zzz {
  position: absolute;
  bottom: 120%;
  left: calc(50% + var(--F) * .25);
  font: 800 calc(var(--F) * .14)/1 ui-rounded, "Nunito", system-ui, sans-serif;
  opacity: 0;
  pointer-events: none;
}
.nf-peek.asleep .zzz { opacity: .55; animation: nf-peek-z 2.4s ease-in-out infinite; }
@keyframes nf-peek-z { 0% { transform: translate(0, 10px) scale(.7); opacity: 0; } 30% { opacity: .55; } 100% { transform: translate(18px, -24px) scale(1.1); opacity: 0; } }
.nf-peek .say {
  position: absolute;
  bottom: 150%;
  left: calc(50% + var(--F) * .32);
  z-index: 3;
  width: max-content;
  max-width: 11rem;
  margin: 0;
  padding: .45rem .75rem;
  border-radius: 1rem 1rem 1rem .2rem;
  background: #fff;
  box-shadow: 0 6px 16px -6px rgba(80, 30, 20, .35);
  font-size: .875rem;
  font-weight: 700;
  line-height: 1.25;
  text-align: left;
  transform: scale(0);
  transform-origin: 0 100%;
  transition: transform .3s cubic-bezier(.3, 1.6, .5, 1);
}
.nf-peek .say:not(:empty) { transform: none; }

/* Copy and buttons */
.nf-peek h1 { margin: clamp(1.25rem, 4vw, 2rem) 0 .4rem; font-size: clamp(1.6rem, 5vw, 2.3rem); font-weight: 800; line-height: 1.1; letter-spacing: -.02em; }
.nf-peek .lede { max-width: 26rem; margin: 0 0 1.5rem; color: #6d5450; }
.nf-peek .home {
  display: inline-block;
  padding: .85rem 1.6rem;
  border-radius: 999px;
  background: var(--clay);
  color: #2b120a;
  font-weight: 800;
  text-decoration: none;
  box-shadow: inset 0 -5px 0 rgba(160, 50, 20, .22), inset 0 4px 6px rgba(255, 255, 255, .45), 0 12px 22px -10px rgba(200, 80, 40, .7);
  transition: transform .15s;
}
.nf-peek .home:hover { transform: translateY(-2px); }
.nf-peek .home:active { transform: translateY(1px); }
.nf-peek .home.nudge { animation: nf-peek-nudge .7s .15s; }
@keyframes nf-peek-nudge { 0%, 100% { transform: none; } 20% { transform: rotate(-6deg) scale(1.08); } 45% { transform: rotate(5deg) scale(1.08); } 70% { transform: rotate(-3deg); } }
.nf-peek .links { display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; margin-top: 1.25rem; }
.nf-peek .links a {
  padding: .4rem .9rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, .65);
  color: var(--ink);
  font-size: .875rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: inset 0 -3px 0 rgba(120, 60, 50, .12), 0 6px 12px -8px rgba(80, 30, 20, .4);
}
.nf-peek .links a:hover { background: #fff; }
.nf-peek a:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .nf-peek .buddy, .nf-peek .hand { animation: none; transition: none; }
  .nf-peek .arm .rot, .nf-peek .pupil, .nf-peek .lid, .nf-peek .shut, .nf-peek .say, .nf-peek .home { transition: none; }
  .nf-peek.poked .buddy svg, .nf-peek .home.nudge, .nf-peek.asleep .zzz { animation: none; }
}`;
