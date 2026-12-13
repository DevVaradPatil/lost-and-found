import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CodePanel } from "@/components/code-panel";
import { KeyNav, Preview } from "@/components/preview";
import { templates } from "@/lib/data";
import { kb, label } from "@/lib/labels";

export function generateStaticParams() {
  return templates.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/t/[slug]">) {
  const { slug } = await params;
  const template = templates.find((t) => t.slug === slug);
  if (!template) return {};
  const images = template.poster ? `/posters/${slug}.jpg` : undefined;
  return { title: template.name, description: template.description, openGraph: { images }, alternates: { canonical: `/t/${slug}` } };
}

const CHECKS = [
  "Home link and message are real HTML, visible from the first paint",
  "Everything works with a keyboard",
  "Respects reduced motion",
  "Still readable with JavaScript off",
];

// The slug is read inside Suspense so every /t/* link can share one prefetched shell.
export default function TemplatePage({ params }: PageProps<"/t/[slug]">) {
  return (
    <main className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
      <Suspense fallback={<Skeleton />}>
        <TemplateDetails params={params} />
      </Suspense>
    </main>
  );
}

function Skeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="py-6"><div className="h-5 w-24 rounded bg-ink-3" /></div>
      <div className="h-3 w-32 rounded bg-ink-3" />
      <div className="mt-4 h-16 w-72 rounded bg-ink-3" />
      <div className="mt-4 h-5 w-full max-w-xl rounded bg-ink-3" />
      <div className="mt-14 aspect-[16/10] w-full rounded-2xl bg-ink-2" />
    </div>
  );
}

async function TemplateDetails({ params }: { params: PageProps<"/t/[slug]">["params"] }) {
  const { slug } = await params;
  const index = templates.findIndex((t) => t.slug === slug);
  if (index < 0) notFound();
  const t = templates[index];
  const prev = templates[index - 1]?.slug;
  const next = templates[index + 1]?.slug;

  return (
    <>
      <KeyNav prev={prev} next={next} />

      <div className="flex items-center justify-between py-6 text-sm">
        <Link href="/#gallery" className="text-muted transition hover:text-paper">
          <span aria-hidden="true">←</span> All pages
        </Link>
        <div className="flex items-center gap-1 font-mono text-xs text-muted">
          <NavArrow slug={prev} label="Previous page">←</NavArrow>
          <span className="px-1.5">{index + 1} / {templates.length}</span>
          <NavArrow slug={next} label="Next page">→</NavArrow>
        </div>
      </div>

      <div className="flex flex-col gap-8 pb-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[.14em] text-muted uppercase">
            {label(t.tier)} · {label(t.interaction)}
          </p>
          <h1 className="mt-3 font-serif text-6xl leading-none sm:text-7xl">{t.name}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{t.description}</p>
        </div>
        <dl className="grid shrink-0 grid-cols-3 gap-8 font-mono text-xs">
          <div>
            <dt className="text-muted">Weight</dt>
            <dd className="mt-1">{kb(t.weight)} gz</dd>
          </div>
          <div>
            <dt className="text-muted">Deps</dt>
            <dd className="mt-1">{t.deps.length ? t.deps.join(", ") : "None"}</dd>
          </div>
          <div>
            <dt className="text-muted">Tech</dt>
            <dd className="mt-1">{t.tech.map(label).join(", ")}</dd>
          </div>
        </dl>
      </div>

      <Preview slug={t.slug} name={t.name} />

      <div className="mt-16 grid gap-14 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <h2 className="font-serif text-4xl">Get the code</h2>
          <CodePanel slug={t.slug} files={t.files} deps={t.deps} devDeps={t.devDeps ?? []} />
        </section>

        <aside className="space-y-10 lg:pt-3">
          <div>
            <h2 className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">Props</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {t.props.map((p) => (
                <li key={p.name} className="py-3">
                  <div className="flex items-baseline justify-between gap-3 font-mono text-xs">
                    <span className="text-accent">{p.name}</span>
                    <span className="truncate text-muted">{p.default}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{p.description}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">In the HTML version these live in <code className="font-mono text-paper">CONFIG</code> or the markup.</p>
          </div>

          <div>
            <h2 className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">Checked</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CHECKS.map((c) => (
                <li key={c} className="flex gap-2.5">
                  <span aria-hidden="true" className="text-accent">✓</span>
                  <span className="text-paper/80">{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[11px] tracking-[.14em] text-muted uppercase">Inspired by</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {t.inspiredBy.map((i) => (
                <li key={i.url}>
                  <a href={i.url} target="_blank" rel="noopener noreferrer" className="text-paper/80 underline decoration-line-strong underline-offset-4 transition hover:text-paper hover:decoration-accent">
                    {i.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">Ideas only. The code here is written from scratch and MIT licensed.</p>
          </div>
        </aside>
      </div>
    </>
  );
}

function NavArrow({ slug, label, children }: { slug?: string; label: string; children: string }) {
  const cls = "grid size-8 place-items-center rounded-full border border-line-strong";
  return slug ? (
    <Link href={`/t/${slug}`} aria-label={label} className={`${cls} transition hover:border-paper/40 hover:text-paper`}>{children}</Link>
  ) : (
    <span aria-hidden="true" className={`${cls} opacity-30`}>{children}</span>
  );
}
