import { Gallery } from "@/components/gallery";
import { Showcase } from "@/components/showcase";
import { summaries } from "@/lib/data";

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-8">
      <section className="grid grid-cols-1 gap-12 pt-16 pb-20 sm:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:pb-28">
        <div>
          <p className="font-mono text-xs tracking-[.14em] text-muted uppercase">
            Open-source 404 library · {summaries.length} pages
          </p>
          <h1 className="mt-6 text-[clamp(2.75rem,6vw,4.75rem)] leading-[.95] font-semibold tracking-[-.035em]">
            This page exists.
            <br />
            <span className="font-serif text-[1.12em] font-normal tracking-[-.01em] text-accent italic">These don&rsquo;t.</span>
          </h1>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-muted">
            Hand-built 404 pages worth getting lost on, from quietly perfect to fully 3D. Preview them live, copy the code, ship it.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#gallery"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-ink transition hover:brightness-110 active:scale-[.97]"
            >
              Browse the library <span aria-hidden="true">↓</span>
            </a>
            <span className="font-mono text-xs text-muted">HTML · React · Next.js · Tailwind</span>
          </div>
        </div>
        <Showcase items={summaries} start="glass" />
      </section>

      <Gallery items={summaries} />

      <section className="mt-28 mb-24 grid gap-10 border-t border-line pt-14 md:grid-cols-3">
        {[
          ["01", "Pick one", "Every page runs live, right here. Poke it, break it, check it on mobile."],
          ["02", "Copy it", "One file of plain HTML, or a React component. Next.js wiring and a shadcn CLI command included."],
          ["03", "Make it yours", "Same small set of props everywhere: home link, title, message. Swap designs any time."],
        ].map(([n, title, body]) => (
          <div key={n}>
            <p className="font-mono text-xs text-accent">{n}</p>
            <h2 className="mt-3 font-serif text-3xl">{title}</h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
