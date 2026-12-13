"use client";

import { useSyncExternalStore } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  /** The headline. */
  title?: string;
  /** Listed in the classifieds column. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];
const BLURBS = ["Fresh stories daily.", "Answers to most questions.", "Fair rates, no surprises.", "Friendly staff, open late.", "Ask at the counter."];

// Browser-only values: the server renders the fallback, the client fills them in.
const subscribe = () => () => {};
function currentPath() {
  try { return decodeURI(window.location.pathname); } catch { return window.location.pathname; }
}
const today = () => new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

export default function NotFound({ homeHref = "/", title = "Page vanishes without a trace", links = LINKS }: Props) {
  const path = useSyncExternalStore(subscribe, currentPath, () => "an unknown address");
  const date = useSyncExternalStore(subscribe, today, () => "Late edition");

  return (
    <div className="nf-front">
      <style>{css}</style>
      <article className="sheet">
        <div className="topline"><span>Vol. CDIV · No. 404</span><span>Weather: clear, 0% chance of this page</span><span>Price: one click</span></div>
        <p className="masthead">The Daily Request</p>
        <div className="dateline"><span>{date}</span><span>“All the pages that fit, and one that doesn&apos;t”</span></div>

        <div className="grid">
          <main>
            <h1>{title}</h1>
            <p className="deck">Last seen at <code>{path}</code>. Readers are urged to return home.</p>
            <a className="home" href={homeHref}>Back to the front page <span aria-hidden="true">→</span></a>

            <div className="story">
              <p className="byline">By our web correspondent</p>
              <p>Readers were left puzzled this morning when a page failed to appear at its usual address. Neighbours describe it as quiet, well formatted and “never any trouble.”</p>
              <figure>
                <div className="halftone" aria-hidden="true">
              <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
              <defs><linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#b4b4b4" /><stop offset="1" stopColor="#6a6a6a" /></linearGradient></defs>
              <rect width="400" height="300" fill="url(#wall)" />
              <rect y="236" width="400" height="64" fill="#3c3c3c" />
              <path d="M200 52 L136 98 M200 52 L264 98" stroke="#333" strokeWidth="3" />
              <circle cx="200" cy="50" r="5" fill="#222" />
              <g transform="rotate(3 200 160)">
              <rect x="128" y="96" width="144" height="122" fill="#111" />
              <rect x="146" y="114" width="108" height="86" fill="#fafafa" />
              <rect x="136" y="222" width="140" height="10" fill="#000" opacity=".35" />
              </g>
              </svg>
                </div>
                <figcaption>The spot where the page used to hang. (Photo: staff)</figcaption>
              </figure>
              <p>Server logs confirm the request arrived on time, but nothing was waiting at the other end. Experts have ruled out foul play, pointing instead to a broken link, a mistyped address, or a page that simply moved on.</p>
              <blockquote>“It was right here yesterday. I&apos;m almost sure.”</blockquote>
              <p>Search parties have been sent to the home page, where most missing pages eventually turn up. Anyone who wishes to help is encouraged to start there, or to try the listings in today&apos;s classifieds.</p>
              <p>The page&apos;s family has asked for privacy, and for people to update their bookmarks.</p>
            </div>
          </main>

          <aside>
            <h2>Classifieds</h2>
            <ul className="ads">
              {links.map((link, i) => (
                <li key={link.href}>
                  <a href={link.href}><strong>{link.label.toUpperCase()}.</strong> {BLURBS[i % BLURBS.length]} Visit {link.href}.</a>
                </li>
              ))}
            </ul>
            <div className="brief">
              <p><strong>Corrections.</strong> Yesterday&apos;s edition said this page existed. We regret the error.</p>
              <p><strong>Lost &amp; found.</strong> One page, last seen online. Answers to “404”.</p>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}

const css = `
.nf-front {
  --ink: #1b1915;
  --paper: #f2ecdf;
  --rule: #1b1915;
  min-height: 100vh;
  min-height: 100dvh;
  padding: clamp(1rem, 4vw, 3.5rem) clamp(.75rem, 3vw, 2rem);
  background: radial-gradient(ellipse at 50% 30%, #3a332c 0%, #1d1a17 70%);
  color: var(--ink);
  font: 400 1rem/1.5 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
  box-sizing: border-box;
  overflow-x: hidden;
}
.nf-front *, .nf-front *::before, .nf-front *::after { box-sizing: border-box; }
.nf-front .sheet {
  position: relative;
  max-width: 64rem;
  margin: 0 auto;
  padding: clamp(1.1rem, 3.5vw, 2.75rem);
  background-color: var(--paper);
  /* paper grain */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .26 0 0 0 0 .18 0 0 0 .14 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
    linear-gradient(100deg, rgba(120, 90, 40, .07), transparent 30%, transparent 70%, rgba(120, 90, 40, .09));
  box-shadow: 0 1px 0 rgba(255, 255, 255, .5) inset, 0 30px 60px -20px rgba(0, 0, 0, .65), 0 8px 18px rgba(0, 0, 0, .35);
  transform: rotate(-.6deg);
  animation: nf-front-drop 1s cubic-bezier(.2, .85, .25, 1) both;
}
@keyframes nf-front-drop {
  from { opacity: 0; transform: translateY(-48px) rotate(-5deg) scale(1.05); }
  60% { opacity: 1; }
}

.nf-front .topline {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: .4rem;
  border-bottom: 1px solid var(--rule);
  font: 600 .6875rem/1.3 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: .12em;
  text-transform: uppercase;
}
.nf-front .masthead {
  margin: .35rem 0 0;
  padding: .15rem 0 .35rem;
  border-bottom: 4px double var(--rule);
  font: 700 clamp(2.4rem, 8.5vw, 5.75rem)/1 "Bodoni 72", "Bodoni MT", Didot, "Times New Roman", serif;
  letter-spacing: -.02em;
  text-align: center;
}
.nf-front .dateline {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: .25rem 1rem;
  padding: .4rem 0;
  border-bottom: 1px solid var(--rule);
  font-size: .8125rem;
  font-style: italic;
}

.nf-front .grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 15rem;
  gap: 0 2rem;
  margin-top: 1.25rem;
}
.nf-front h1 {
  margin: 0;
  font: 900 clamp(2.2rem, 7.2vw, 5.4rem)/.9 "Bodoni 72", "Bodoni MT", Didot, "Times New Roman", serif;
  letter-spacing: -.025em;
  text-transform: uppercase;
  text-wrap: balance;
}
.nf-front .deck {
  margin: .9rem 0 0;
  padding-bottom: .9rem;
  border-bottom: 1px solid var(--rule);
  font-size: clamp(1.05rem, 2.2vw, 1.3rem);
  font-style: italic;
  line-height: 1.35;
}
.nf-front .deck code {
  padding: 0 .2em;
  background: rgba(27, 25, 21, .08);
  font: 600 .85em ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-style: normal;
  word-break: break-all;
}
.nf-front .home {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  margin: 1rem 0 0;
  padding: .7rem 1.1rem;
  background: var(--ink);
  color: var(--paper);
  font: 700 .8125rem/1 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: .1em;
  text-transform: uppercase;
  text-decoration: none;
  transition: transform .15s, box-shadow .15s;
}
.nf-front .home:hover { transform: translate(-2px, -2px); box-shadow: 3px 3px 0 #b3261e; }
.nf-front a:focus-visible { outline: 2px solid #b3261e; outline-offset: 3px; }

.nf-front .story {
  margin-top: 1.25rem;
  columns: 2 15rem;
  column-gap: 2rem;
  column-rule: 1px solid rgba(27, 25, 21, .35);
  font-size: .9375rem;
  text-align: justify;
  hyphens: auto;
}
.nf-front .story p { margin: 0 0 .8rem; }
.nf-front .byline + p::first-letter {
  float: left;
  margin: .32rem .45rem 0 0;
  font: 900 3.6rem/.72 "Bodoni 72", "Bodoni MT", Didot, "Times New Roman", serif;
}
.nf-front .byline {
  margin: 0 0 .6rem;
  font: 600 .6875rem/1.3 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  letter-spacing: .12em;
  text-transform: uppercase;
}
.nf-front blockquote {
  break-inside: avoid;
  margin: .4rem 0 1rem;
  padding: .7rem 0;
  border-block: 2px solid var(--rule);
  font: italic 700 1.3rem/1.2 "Bodoni 72", "Bodoni MT", Didot, "Times New Roman", serif;
  text-align: left;
}

.nf-front figure { break-inside: avoid; margin: 0 0 1rem; }
.nf-front figcaption { margin-top: .35rem; font-size: .75rem; font-style: italic; text-align: left; }
/* Halftone: blurred picture + dot screen, thresholded by contrast, printed with multiply. */
.nf-front .halftone {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #fff;
  filter: contrast(30) grayscale(1);
  mix-blend-mode: multiply;
}
.nf-front .halftone svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: blur(2px) brightness(.72); }
.nf-front .halftone::after {
  content: "";
  position: absolute;
  inset: -60%;
  background: radial-gradient(circle at center, #000, #fff) 0 0 / 6px 6px;
  mix-blend-mode: color-dodge;
  transform: rotate(22deg);
}

.nf-front aside { padding-left: 2rem; border-left: 1px solid var(--rule); }
.nf-front aside h2 {
  margin: 0 0 .5rem;
  padding: .3rem 0;
  border-block: 3px double var(--rule);
  font: 900 1.25rem/1 "Bodoni 72", "Bodoni MT", Didot, "Times New Roman", serif;
  letter-spacing: .06em;
  text-align: center;
  text-transform: uppercase;
}
.nf-front .ads { margin: 0; padding: 0; list-style: none; }
.nf-front .ads li { padding: .6rem 0; border-bottom: 1px dashed rgba(27, 25, 21, .45); font-size: .875rem; line-height: 1.35; }
.nf-front .ads a { color: inherit; text-decoration: none; }
.nf-front .ads a:hover strong { text-decoration: underline; }
.nf-front .ads strong { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; letter-spacing: .04em; }
.nf-front .brief { margin-top: 1rem; padding: .7rem; border: 1px solid var(--rule); font-size: .8125rem; }
.nf-front .brief p { margin: 0 0 .5rem; }
.nf-front .brief p:last-child { margin: 0; }

@media (max-width: 760px) {
  .nf-front .grid { grid-template-columns: 1fr; }
  .nf-front aside { margin-top: 1.25rem; padding: 0; border: 0; }
  .nf-front .topline span:nth-child(2) { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .nf-front .sheet { animation: none; }
  .nf-front .home { transition: none; }
}
@media print {
  .nf-front { padding: 0; background: none; }
  .nf-front .sheet { transform: none; box-shadow: none; animation: none; }
}
`;
