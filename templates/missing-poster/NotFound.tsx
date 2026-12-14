"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** One tear-off tab per link, after the Home tab. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// Shows the missing path, and lets you tear off a tab: pull it down past the
// perforation (or just click it) and it rips, falls, then follows its link.
function missingPoster(root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.querySelector(".path")!.textContent = location.pathname;
  const tabs = [...root.querySelectorAll<HTMLAnchorElement>(".tab")];
  let drag: { a: HTMLAnchorElement; y0: number; dy: number } | null = null;
  let going: HTMLAnchorElement | null = null; // tab that's being torn
  let replay: HTMLAnchorElement | null = null; // our own click, let it through
  let swallow = false; // a click that ends a drag
  let timer = 0;

  const slipOf = (a: HTMLAnchorElement) => a.querySelector<HTMLElement>(".slip")!;

  function tear(a: HTMLAnchorElement) {
    going = a;
    a.classList.add("torn");
    const go = () => { replay = a; a.click(); };
    if (reduced) return go();
    const slip = slipOf(a);
    slip.style.transition = "transform .75s cubic-bezier(.5, 0, .9, .5), opacity .75s";
    slip.style.transform = `translateY(110vh) rotate(${Math.random() < .5 ? -28 : 28}deg)`;
    slip.style.opacity = "0";
    timer = window.setTimeout(go, 600);
  }

  function reset() {
    clearTimeout(timer);
    going = replay = drag = null;
    tabs.forEach((a) => {
      a.classList.remove("torn");
      slipOf(a).removeAttribute("style");
    });
  }

  function click(e: MouseEvent) {
    const a = e.currentTarget as HTMLAnchorElement;
    if (replay === a) return void (replay = null);
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (swallow) return void (swallow = false);
    if (!going) tear(a);
  }

  function down(e: PointerEvent) {
    swallow = false;
    if (going || e.button !== 0) return;
    const a = e.currentTarget as HTMLAnchorElement;
    drag = { a, y0: e.clientY, dy: 0 };
    a.setPointerCapture(e.pointerId);
    slipOf(a).style.transition = "none";
  }

  function move(e: PointerEvent) {
    if (!drag || drag.a !== e.currentTarget) return;
    const raw = Math.max(0, e.clientY - drag.y0);
    drag.dy = raw < 30 ? raw : 30 + (raw - 30) * .55; // the paper resists
    slipOf(drag.a).style.transform = `translateY(${drag.dy}px) rotate(${drag.dy / 9}deg)`;
    if (drag.dy > 44) {
      const a = drag.a;
      drag = null;
      swallow = true;
      tear(a);
    }
  }

  function up(e: PointerEvent) {
    if (!drag || drag.a !== e.currentTarget) return;
    const slip = slipOf(drag.a);
    swallow = drag.dy > 6;
    slip.style.transition = "";
    slip.style.transform = "";
    drag = null;
  }

  const onShow = (e: PageTransitionEvent) => e.persisted && reset();
  const noDrag = (e: Event) => e.preventDefault();
  tabs.forEach((a) => {
    a.addEventListener("click", click);
    a.addEventListener("pointerdown", down);
    a.addEventListener("pointermove", move);
    a.addEventListener("pointerup", up);
    a.addEventListener("pointercancel", up);
    a.addEventListener("dragstart", noDrag);
  });
  addEventListener("pageshow", onShow);
  return () => {
    reset();
    tabs.forEach((a) => {
      a.removeEventListener("click", click);
      a.removeEventListener("pointerdown", down);
      a.removeEventListener("pointermove", move);
      a.removeEventListener("pointerup", up);
      a.removeEventListener("pointercancel", up);
      a.removeEventListener("dragstart", noDrag);
    });
    removeEventListener("pageshow", onShow);
  };
}

export default function NotFound({ homeHref = "/", title = "Have you seen this page?", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => missingPoster(ref.current!), [homeHref, links]);
  const tabs = [{ label: "Home", href: homeHref }, ...links];

  return (
    <div className="nf-poster" ref={ref}>
      <style>{css}</style>
      <div>
        <article className="flyer">
          <span className="tape l" aria-hidden="true" />
          <span className="tape r" aria-hidden="true" />
          <p className="kicker" aria-hidden="true">Missing</p>
          <h1>{title}</h1>
          <div className="photo" role="img" aria-label="A blurry photocopied picture of a blank page"><span className="sheet" /></div>
          <p className="cap">Last known photo. It was a good page.</p>
          <dl>
            <dt>Answers to</dt><dd><code className="path">/</code></dd>
            <dt>Last seen</dt><dd>Right here, just now.</dd>
            <dt>Looks like</dt><dd>About one screen tall. Mostly text. May be wearing a header.</dd>
            <dt>If found</dt><dd>Please return to the <a href={homeHref}>homepage</a>.</dd>
          </dl>
          <p className="reward">Reward: one working link</p>
          <nav className="tabs" aria-label="Tear off a link">
            {tabs.map((t, i) => (
              <a key={i} className="tab" href={t.href} draggable={false}>
                <span className="slip"><b>{t.label}</b><small>{t.href}</small></span>
              </a>
            ))}
          </nav>
        </article>
        <p className="hint">Pull a tab down to tear it off.</p>
      </div>
    </div>
  );
}

const css = `
.nf-poster {
  --paper: #f3f0e8;
  --ink: #161616;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(1.5rem, 5vw, 3.5rem) clamp(.9rem, 4vw, 2rem);
  background-color: #77746e;
  background-image:
    radial-gradient(rgba(0, 0, 0, .09) 1px, transparent 1.6px),
    radial-gradient(rgba(255, 255, 255, .07) 1px, transparent 1.6px),
    radial-gradient(ellipse at 50% 35%, #8f8c86, #5f5c57 80%);
  background-size: 7px 7px, 11px 11px, auto;
  background-position: 0 0, 3px 5px, 0 0;
  color: var(--ink);
  font: 400 .95rem/1.45 "Courier New", Courier, ui-monospace, monospace;
  box-sizing: border-box;
  overflow: hidden;
}
.nf-poster *, .nf-poster *::before, .nf-poster *::after { box-sizing: border-box; }
.nf-poster .flyer {
  position: relative;
  width: min(100%, 30rem);
  padding: clamp(1.25rem, 4vw, 2rem) clamp(1rem, 4.5vw, 2rem) 0;
  background:
    radial-gradient(ellipse at 15% 5%, rgba(0, 0, 0, .07), transparent 40%),
    radial-gradient(ellipse at 90% 95%, rgba(0, 0, 0, .06), transparent 45%),
    var(--paper);
  box-shadow: 0 1px 1px rgba(0, 0, 0, .2), 0 22px 34px -14px rgba(0, 0, 0, .6);
  transform: rotate(-1.2deg);
}
.nf-poster .tape {
  position: absolute;
  top: -.75rem;
  width: 6.5rem;
  height: 1.75rem;
  background: rgba(236, 229, 202, .78);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .18);
}
.nf-poster .tape.l { left: -1.4rem; transform: rotate(-33deg); }
.nf-poster .tape.r { right: -1.4rem; transform: rotate(29deg); }
.nf-poster .kicker {
  margin: 0;
  font: 400 clamp(3.4rem, 16vw, 5.75rem)/.82 Impact, Haettenschweiler, "Arial Narrow Bold", "Franklin Gothic Bold", sans-serif;
  letter-spacing: .03em;
  text-align: center;
  text-transform: uppercase;
}
.nf-poster h1 {
  margin: .55rem 0 1rem;
  font: 700 clamp(1.05rem, 4vw, 1.3rem)/1.2 Arial, Helvetica, sans-serif;
  letter-spacing: .02em;
  text-align: center;
  text-transform: uppercase;
  text-wrap: balance;
}
.nf-poster .photo {
  position: relative;
  width: min(100%, 15rem);
  aspect-ratio: 4 / 3;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, .55);
  background: radial-gradient(ellipse at 50% 40%, #eeebe4, #85827c 85%);
}
.nf-poster .sheet {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34%;
  aspect-ratio: 3 / 4;
  transform: translate(-50%, -50%) rotate(-7deg);
  background:
    linear-gradient(#0000 0 22%, #777 22% 25%, #0000 25% 34%, #777 34% 37%, #0000 37% 46%, #777 46% 49%, #0000 49% 58%, #777 58% 61%, #0000 61%) 18% 0 / 64% 100% no-repeat,
    #fff;
  clip-path: polygon(0 0, 72% 0, 100% 20%, 100% 100%, 0 100%);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, .2);
  filter: drop-shadow(3px 4px 0 rgba(0, 0, 0, .25));
}
.nf-poster .sheet::after { content: ""; position: absolute; top: 0; right: 0; width: 28%; height: 20%; background: linear-gradient(225deg, #0000 50%, #cfccc4 50%); }
/* photocopied halftone over the "photo" */
.nf-poster .photo::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(0, 0, 0, .5) 28%, transparent 31%) 0 0 / 4px 4px;
  mix-blend-mode: multiply;
  opacity: .5;
}
.nf-poster .cap { margin: .35rem 0 1rem; font-size: .7rem; text-align: center; opacity: .7; }
.nf-poster dl { display: grid; grid-template-columns: auto 1fr; gap: .3rem .75rem; margin: 0; }
.nf-poster dt { font-weight: 700; text-transform: uppercase; }
.nf-poster dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.nf-poster .path { padding: 0 .2em; background: rgba(0, 0, 0, .08); font: inherit; font-weight: 700; }
.nf-poster dd a { color: inherit; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.nf-poster .reward {
  width: fit-content;
  margin: 1.1rem auto 0;
  padding: .35rem .8rem;
  border: 3px solid #c0362c;
  border-radius: 4px;
  color: #c0362c;
  font: 700 1rem/1.2 Arial, Helvetica, sans-serif;
  letter-spacing: .06em;
  text-transform: uppercase;
  transform: rotate(-3deg);
  opacity: .85;
}
/* the tear-off strip */
.nf-poster .tabs {
  display: flex;
  margin: 1.25rem calc(-1 * clamp(1rem, 4.5vw, 2rem)) 0;
  border-top: 2px dashed rgba(0, 0, 0, .45);
}
.nf-poster .tab {
  position: relative;
  flex: 1;
  height: 8.5rem;
  color: inherit;
  text-decoration: none;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
.nf-poster .tab + .tab { border-left: 1px dashed rgba(0, 0, 0, .4); }
.nf-poster .slip {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .4rem;
  padding: .5rem 0;
  background: var(--paper);
  writing-mode: vertical-rl;
  transform-origin: 50% 0;
  transition: transform .3s cubic-bezier(.3, 1.6, .5, 1);
}
.nf-poster .slip b { font: 700 .95rem/1 Arial, Helvetica, sans-serif; letter-spacing: .04em; text-transform: uppercase; }
.nf-poster .slip small { font-size: .7rem; opacity: .65; }
.nf-poster .tab:first-child b { padding: .25rem .1rem; border: 2px solid #c0362c; border-radius: 999px; color: #c0362c; }
.nf-poster .tab:hover .slip { transform: rotate(-3deg); }
.nf-poster .tab:focus-visible { outline: none; }
.nf-poster .tab:focus-visible .slip { outline: 2px solid #c0362c; outline-offset: -4px; }
.nf-poster .tab.torn::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: .6rem;
  background: var(--paper);
  clip-path: polygon(0 0, 100% 0, 100% 60%, 88% 100%, 74% 45%, 60% 95%, 44% 40%, 30% 100%, 16% 50%, 0 90%);
}
.nf-poster .hint { margin: 1rem 0 0; color: #eceae4; font-size: .75rem; text-align: center; opacity: .8; }
@media (prefers-reduced-motion: reduce) {
  .nf-poster .slip { transition: none; }
  .nf-poster .tab:hover .slip { transform: none; }
}`;
