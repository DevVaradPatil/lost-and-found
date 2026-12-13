"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { byLabelOrder, label, weightLabel, type Summary } from "@/lib/labels";
import { Frame } from "./frame";

const GROUPS = [
  { key: "vibe", title: "Vibe", values: (s: Summary) => s.vibe },
  { key: "tech", title: "Tech", values: (s: Summary) => s.tech },
  { key: "interaction", title: "Interaction", values: (s: Summary) => [s.interaction] },
] as const;

type Key = (typeof GROUPS)[number]["key"];
type Filters = Record<Key, string[]>;
const NONE: Filters = { vibe: [], tech: [], interaction: [] };

// Search and filters live in the URL, so a filtered view can be shared.
const URL_CHANGED = "nf-gallery-url";
function subscribe(onChange: () => void) {
  window.addEventListener(URL_CHANGED, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(URL_CHANGED, onChange);
    window.removeEventListener("popstate", onChange);
  };
}
function parse(search: string) {
  const params = new URLSearchParams(search);
  const list = (k: string) => params.get(k)?.split(",").filter(Boolean) ?? [];
  return { query: params.get("q") ?? "", filters: { vibe: list("vibe"), tech: list("tech"), interaction: list("interaction") } };
}

export function Gallery({ items }: { items: Summary[] }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const { query, filters } = useMemo(() => parse(search), [search]);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (e: KeyboardEvent) => {
      const typing = (e.target as Element).closest("input, textarea, [contenteditable]");
      if (e.key === "/" && !typing) { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function update(nextQuery: string, nextFilters: Filters) {
    const params = new URLSearchParams();
    if (nextQuery) params.set("q", nextQuery);
    for (const { key } of GROUPS) if (nextFilters[key].length) params.set(key, nextFilters[key].join(","));
    const search = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${search ? `?${search}` : ""}#gallery`);
    window.dispatchEvent(new Event(URL_CHANGED));
  }

  function toggle(key: Key, value: string) {
    const on = filters[key].includes(value);
    update(query, { ...filters, [key]: on ? filters[key].filter((v) => v !== value) : [...filters[key], value] });
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = items.filter((item) => {
    const haystack = [item.name, item.description, item.tier, ...item.vibe, ...item.tech, item.interaction, ...item.deps]
      .map((v) => `${v} ${label(v)}`)
      .join(" ")
      .toLowerCase();
    return (
      words.every((w) => haystack.includes(w)) &&
      GROUPS.every(({ key, values }) => !filters[key].length || values(item).some((v) => filters[key].includes(v)))
    );
  });
  const active = words.length > 0 || GROUPS.some(({ key }) => filters[key].length > 0);

  return (
    <section id="gallery" className="scroll-mt-14">
      <div className="sticky top-14 z-30 -mx-5 border-b border-line bg-ink/85 px-5 py-3.5 backdrop-blur-md sm:-mx-8 sm:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
          <label className="relative block w-full lg:w-72 lg:shrink-0">
            <span className="sr-only">Search 404 pages</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 left-3.5 size-3.5 -translate-y-1/2 fill-none stroke-muted stroke-[1.6]">
              <circle cx="7" cy="7" r="4.75" />
              <path d="m10.5 10.5 3.5 3.5" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => update(e.target.value, filters)}
              placeholder="Search 404s…"
              className="h-10 w-full rounded-full border border-line-strong bg-ink-2 pr-10 pl-9 text-sm placeholder:text-muted focus:border-paper/40 focus:outline-none"
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-line-strong px-1.5 font-mono text-[10px] text-muted">/</kbd>
          </label>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {GROUPS.map(({ key, title, values }) => (
              <div key={key} role="group" aria-label={title} className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] tracking-[.14em] text-muted uppercase">{title}</span>
                {[...new Set(items.flatMap(values))].sort(byLabelOrder).map((value) => {
                  const on = filters[key].includes(value);
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(key, value)}
                      className={`h-7 rounded-full border px-3 text-xs transition ${
                        on ? "border-accent bg-accent text-ink" : "border-line-strong text-paper/80 hover:border-paper/40 hover:text-paper"
                      }`}
                    >
                      {label(value)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-3 font-mono text-xs whitespace-nowrap text-muted lg:ml-auto">
            {active && (
              <button type="button" onClick={() => update("", NONE)} className="underline underline-offset-4 hover:text-paper">
                Clear
              </button>
            )}
            <span aria-live="polite">{visible.length} of {items.length}</span>
          </div>
        </div>
      </div>

      {visible.length ? (
        <div className="grid gap-x-6 gap-y-12 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => <Card key={item.slug} item={item} />)}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="font-serif text-4xl">Nothing found.</p>
          <p className="mt-2 text-muted">Which is a little ironic, given the theme.</p>
          <button type="button" onClick={() => update("", NONE)} className="mt-6 h-10 rounded-full border border-line-strong px-5 text-sm hover:border-paper/40">
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}

// Cards show a poster; the live template only runs while a mouse hovers or the card has focus,
// so the gallery never runs a dozen canvases at once.
function Card({ item }: { item: Summary }) {
  const [live, setLive] = useState(false);
  const off = () => setLive(false);
  return (
    <Link
      href={`/t/${item.slug}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setLive(true)}
      onPointerLeave={off}
      onFocus={() => setLive(true)}
      onBlur={off}
      className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-ink-2 transition duration-300 group-hover:-translate-y-1 group-hover:border-line-strong group-hover:shadow-[0_30px_80px_-40px_rgba(255,90,31,.45)]">
        {item.poster ? (
          <>
            <Image src={`/posters/${item.slug}.jpg`} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
            {live && (
              <div className="absolute inset-0">
                <Frame slug={item.slug} inert title={`${item.name}, live`} className="h-full" />
              </div>
            )}
          </>
        ) : (
          <Frame slug={item.slug} lazy inert title={`${item.name} thumbnail`} className="h-full" />
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-[1.75rem] leading-none">{item.name}</h3>
        <span className="shrink-0 font-mono text-[11px] text-muted">{weightLabel(item.deps, item.weight)}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{item.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[item.tier, ...item.tech, item.interaction].map((v) => (
          <span key={v} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] text-paper/70">
            {label(v)}
          </span>
        ))}
      </div>
    </Link>
  );
}
