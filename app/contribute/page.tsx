import type { Metadata } from "next";
import Link from "next/link";
import { REPO_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contribute",
  description: "Add your own 404 page to Lost & Found: one folder, an HTML file, a React file and a little metadata.",
};

const QUALITY_BAR = [
  "The <h1> and a Home link are real HTML, visible at first paint, and still there with JavaScript off.",
  "Everything works with a keyboard, with a visible focus style. Text contrast meets WCAG AA.",
  "Reduced motion gives a calm or static version.",
  "Touch works, and nothing overflows sideways at 375px wide.",
  "Animation stops when it isn't needed, and the React cleanup removes every listener, timer and frame.",
  "Canvas and WebGL cap the device pixel ratio at 2.",
  "CSS-only under 10 KB gzipped, canvas under 25 KB. Anything heavier lists its dependencies.",
  "The HTML file has <meta name=\"robots\" content=\"noindex\">.",
  "No tracking, and no network calls except pinned CDN libraries.",
];

const FOLDER = `templates/<slug>/
  meta.json        name, description, labels, props, credits
  404.html         the HTML version, one self-contained file
  NotFound.tsx     the React version (also used for Next.js)
  poster.jpg       npm run posters -- <slug>`;

const COMMANDS = `npm install
npm run dev          # builds the templates and lists any problems
# then open /t/<slug> and /anything?nf=<slug>
npm run posters -- <slug>
npm run lint`;

export default function ContributePage() {
  const guide = REPO_URL ? `${REPO_URL}/blob/main/CONTRIBUTING.md` : null;
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
      <p className="font-mono text-xs tracking-[.14em] text-muted uppercase">Contribute</p>
      <h1 className="mt-3 font-serif text-6xl leading-none sm:text-7xl">Add a 404 page</h1>
      <p className="mt-6 text-lg leading-relaxed text-muted">
        Every template here is one folder: an HTML file, a React file and a little metadata. The build checks most of the
        rules for you and lists every problem at once.
      </p>

      <ol className="mt-16 space-y-14">
        <Step n="01" title="Start with an idea">
          <p>
            Take techniques, not IP: no recreations of a specific game, film, brand or mascot. Credit whatever inspired you.
            And remember the visitor is lost, so a way home stays visible whatever the gimmick.
          </p>
          {REPO_URL && (
            <p className="mt-3">
              Not sure it fits? <a href={`${REPO_URL}/issues/new?template=template-idea.md`} className={link}>Suggest it first</a>.
            </p>
          )}
        </Step>
        <Step n="02" title="Build it">
          <p>
            Copy a template of the same tier and follow its pattern: CSS scoped under <code className={code}>.nf-&lt;slug&gt;</code>,
            settings in <code className={code}>CONFIG</code>, one shared function for the behaviour, and the same CSS string in both versions.
          </p>
          <pre className={pre}>{FOLDER}</pre>
        </Step>
        <Step n="03" title="Check it and open a pull request">
          <pre className={pre}>{COMMANDS}</pre>
          <p className="mt-3">One template per pull request. The description has the checklist below.</p>
        </Step>
      </ol>

      <section className="mt-20 border-t border-line pt-10">
        <h2 className="font-serif text-4xl">The quality bar</h2>
        <ul className="mt-6 space-y-3">
          {QUALITY_BAR.map((item) => (
            <li key={item} className="flex gap-3 text-paper/85">
              <span aria-hidden="true" className="text-accent">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-muted">
          The full guide, including the <code className={code}>meta.json</code> fields, is in{" "}
          {guide ? <a href={guide} className={link}>CONTRIBUTING.md</a> : <code className={code}>CONTRIBUTING.md</code>} at the root of
          the repo. Want to see the rules in action first? <Link href="/#gallery" className={link}>Browse the templates</Link>.
        </p>
      </section>
    </main>
  );
}

const link = "text-paper underline decoration-line-strong underline-offset-4 transition hover:decoration-accent";
const code = "rounded bg-ink-3 px-1.5 py-0.5 font-mono text-[.85em] text-paper";
const pre = "mt-5 overflow-x-auto rounded-xl border border-line bg-[#0e0e10] p-5 font-mono text-[13px] leading-relaxed text-paper/85";

function Step({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <li className="grid gap-4 sm:grid-cols-[4rem_1fr]">
      <span className="font-mono text-sm text-accent">{n}</span>
      <div className="min-w-0 leading-relaxed text-muted">
        <h2 className="mb-3 font-serif text-3xl text-paper">{title}</h2>
        {children}
      </div>
    </li>
  );
}
