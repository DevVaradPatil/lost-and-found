"use client";

import Matter from "matter-js";
import { Fragment, useEffect, useRef } from "react";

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
const MESSAGE = "This page couldn't hold itself together. Drag the pieces around, or fix it and pick a link.";

// Every [data-piece] becomes a matter-js body: the page falls apart after a
// moment, pieces can be dragged, a tap on a link still follows it, and the
// button puts everything back.
function gravity(root: HTMLElement) {
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const button = root.querySelector<HTMLButtonElement>(".fix")!;
  const pieces = [...root.querySelectorAll<HTMLElement>("[data-piece]")];
  const engine = Engine.create({ enableSleeping: true });
  let items: { el: HTMLElement; body: Matter.Body; x0: number; y0: number }[] = [];
  let walls: Matter.Body[] = [];
  let grab: { constraint: Matter.Constraint; start: Matter.Vector; moved: boolean } | null = null;
  let swallowClick = false;
  let frame = 0;
  let timer = 0;

  const local = (e: PointerEvent): Matter.Vector => {
    const box = root.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  function buildWalls() {
    const { width: w, height: h } = root.getBoundingClientRect();
    const t = 400;
    Composite.remove(engine.world, walls);
    walls = [
      Bodies.rectangle(w / 2, h + t / 2, w + t * 2, t, { isStatic: true }),
      Bodies.rectangle(w / 2, -t / 2, w + t * 2, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, h / 2, t, h + t * 2, { isStatic: true }),
      Bodies.rectangle(w + t / 2, h / 2, t, h + t * 2, { isStatic: true }),
    ];
    Composite.add(engine.world, walls);
  }

  function breakIt() {
    clearTimeout(timer);
    root.classList.remove("shake");
    root.classList.add("broken");
    const box = root.getBoundingClientRect();
    items = pieces.map((el) => {
      el.style.transition = "";
      el.style.transform = "";
      const r = el.getBoundingClientRect();
      const x0 = r.left - box.left + r.width / 2;
      const y0 = r.top - box.top + r.height / 2;
      const body = Bodies.rectangle(x0, y0, r.width, r.height, {
        restitution: 0.3,
        friction: 0.4,
        chamfer: el.tagName === "A" ? { radius: 8 } : undefined,
      });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.06);
      return { el, body, x0, y0 };
    });
    buildWalls();
    Composite.add(engine.world, items.map((i) => i.body));
    button.textContent = "Fix it";
    wake();
  }

  function fix() {
    cancelAnimationFrame(frame);
    frame = 0;
    grab = null;
    Composite.clear(engine.world, false);
    walls = [];
    root.classList.remove("broken");
    for (const { el } of items) {
      el.style.transition = reduced ? "" : "transform .7s cubic-bezier(.2, .8, .2, 1)";
      el.style.transform = "";
    }
    items = [];
    button.textContent = "Break it";
  }

  function loop() {
    Engine.update(engine, 1000 / 60);
    for (const { el, body, x0, y0 } of items) {
      el.style.transform = `translate(${body.position.x - x0}px, ${body.position.y - y0}px) rotate(${body.angle}rad)`;
    }
    // Rest once everything has settled; a grab or resize wakes it again.
    frame = !grab && items.every((i) => i.body.isSleeping) ? 0 : requestAnimationFrame(loop);
  }
  function wake() {
    if (!frame && items.length) frame = requestAnimationFrame(loop);
  }

  function down(e: PointerEvent) {
    const item = items.find((i) => i.el === (e.target as Element).closest("[data-piece]"));
    if (!item || e.button > 0) return;
    const p = local(e);
    Sleeping.set(item.body, false);
    const constraint = Constraint.create({
      pointA: p,
      bodyB: item.body,
      pointB: { x: p.x - item.body.position.x, y: p.y - item.body.position.y },
      stiffness: 0.2,
      damping: 0.1,
      length: 0,
    });
    Composite.add(engine.world, constraint);
    grab = { constraint, start: p, moved: false };
    e.preventDefault(); // no text selection or native link dragging
    wake();
  }
  function move(e: PointerEvent) {
    if (!grab) return;
    const p = local(e);
    grab.constraint.pointA = p;
    if (Math.hypot(p.x - grab.start.x, p.y - grab.start.y) > 6) grab.moved = true;
  }
  function up() {
    if (!grab) return;
    Composite.remove(engine.world, grab.constraint);
    swallowClick = grab.moved; // a drag that ends on a link shouldn't follow it
    grab = null;
  }
  function click(e: MouseEvent) {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopPropagation();
  }
  const toggle = () => (items.length ? fix() : breakIt());
  const resize = new ResizeObserver(() => { if (items.length) { buildWalls(); wake(); } });

  root.addEventListener("pointerdown", down);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up);
  root.addEventListener("pointercancel", up);
  root.addEventListener("click", click, true);
  button.addEventListener("click", toggle);
  resize.observe(root);
  if (!reduced) {
    timer = window.setTimeout(() => {
      root.classList.add("shake");
      timer = window.setTimeout(breakIt, 400);
    }, 1400);
  }

  return () => {
    clearTimeout(timer);
    fix();
    resize.disconnect();
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerup", up);
    root.removeEventListener("pointercancel", up);
    root.removeEventListener("click", click, true);
    button.removeEventListener("click", toggle);
    Engine.clear(engine);
  };
}

export default function NotFound({ homeHref = "/", title = "Page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => gravity(ref.current!), [title, links]);

  return (
    <div className="nf-gravity" ref={ref}>
      <style>{css}</style>
      <button className="fix" type="button">Break it</button>
      <div className="page">
        <p className="kicker" data-piece="">Error 404</p>
        <h1 aria-label={title}>
          {title.split(" ").map((word, i) => (
            <Fragment key={i}>
              {i ? " " : null}
              <span className="word" aria-hidden="true">
                {[...word].map((ch, j) => <span key={j} data-piece="">{ch}</span>)}
              </span>
            </Fragment>
          ))}
        </h1>
        <p className="msg">
          {MESSAGE.split(" ").map((word, i) => (
            <Fragment key={i}>{i ? " " : null}<span data-piece="">{word}</span></Fragment>
          ))}
        </p>
        <nav className="links" aria-label="Where to next">
          <a className="primary" data-piece="" draggable={false} href={homeHref}>Back to home</a>
          {links.map((link) => <a key={link.href} data-piece="" draggable={false} href={link.href}>{link.label}</a>)}
        </nav>
      </div>
    </div>
  );
}

const css = `
.nf-gravity {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 4.5rem 1.5rem 3rem;
  overflow: hidden;
  background: radial-gradient(#d9d3c4 1px, transparent 1.5px) 0 0 / 22px 22px, #f4f1ea;
  color: #1d1c1a;
  font: 400 1rem/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  box-sizing: border-box;
}
.nf-gravity *, .nf-gravity *::before, .nf-gravity *::after { box-sizing: border-box; }
.nf-gravity .page { max-width: 46rem; text-align: center; }
.nf-gravity [data-piece] { display: inline-block; }
.nf-gravity .word { white-space: nowrap; }
.nf-gravity .kicker { margin: 0 0 1rem; padding: .3rem .7rem; border-radius: 999px; background: #1d1c1a; color: #f4f1ea; font: 600 .75rem/1.2 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .1em; text-transform: uppercase; }
.nf-gravity h1 { margin: 0; font-size: clamp(3rem, 11vw, 7.5rem); font-weight: 900; letter-spacing: -.04em; line-height: .95; }
.nf-gravity .msg { max-width: 30rem; margin: 1.4rem auto 2rem; color: #57534b; font-size: 1.125rem; }
.nf-gravity .links { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; }
.nf-gravity .links a {
  padding: .7rem 1.15rem;
  border: 2px solid #1d1c1a;
  border-radius: 10px;
  background: #fff;
  color: inherit;
  font-weight: 650;
  text-decoration: none;
  -webkit-user-drag: none;
}
.nf-gravity .links .primary { position: relative; z-index: 2; background: #ff5b2e; border-color: #ff5b2e; color: #fff; }
.nf-gravity .fix {
  position: absolute;
  z-index: 3;
  top: 1rem;
  right: 1rem;
  padding: .55rem 1rem;
  border: 0;
  border-radius: 999px;
  background: #1d1c1a;
  color: #f4f1ea;
  font: 600 .875rem/1.2 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  cursor: pointer;
}
.nf-gravity a:focus-visible, .nf-gravity .fix:focus-visible { outline: 3px solid #ff5b2e; outline-offset: 3px; }

/* Broken: pieces are physics bodies now */
.nf-gravity.broken { touch-action: none; }
.nf-gravity.broken [data-piece] { cursor: grab; user-select: none; will-change: transform; }
.nf-gravity.shake [data-piece] { animation: nf-gravity-shake .4s linear; }
@keyframes nf-gravity-shake { 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }
`;
