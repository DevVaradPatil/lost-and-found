"use client";

import Link from "next/link";
import { useState } from "react";
import { label, type Summary } from "@/lib/labels";
import { Frame } from "./frame";

export function Showcase({ items, start }: { items: Summary[]; start: string }) {
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((i) => i.slug === start)));
  const item = items[index];

  function shuffle() {
    if (items.length < 2) return;
    let next = index;
    while (next === index) next = Math.floor(Math.random() * items.length);
    setIndex(next);
  }

  return (
    <div>
      <div className="rounded-2xl border border-line-strong bg-ink-2 p-1.5 shadow-[0_50px_140px_-50px_rgba(255,90,31,.35)]">
        <div className="flex items-center gap-3 px-2.5 pt-1 pb-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-white/10" />
            <span className="size-2.5 rounded-full bg-white/10" />
            <span className="size-2.5 rounded-full bg-white/10" />
          </div>
          <div className="mx-auto min-w-0 truncate rounded-md bg-ink-3 px-3 py-1 font-mono text-[11px] text-muted sm:min-w-80 sm:text-center">
            yoursite.com/blog/2019/<span className="text-paper">the-page-you-wanted</span>
          </div>
          <span className="hidden w-[42px] sm:block" />
        </div>
        <Frame key={item.slug} slug={item.slug} minWidth={960} title={`${item.name}, live preview`} className="aspect-[16/10] rounded-xl bg-ink-3" />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="font-serif text-3xl leading-none">{item.name}</span>
          <span className="truncate font-mono text-xs text-muted">
            {[item.tier, ...item.tech].map(label).join(" · ")}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={shuffle}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm transition hover:border-paper/40 active:scale-[.97]"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-none stroke-current stroke-[1.5]">
              <path d="M1.5 4.5h2.6c1.3 0 2.4.7 3 1.8l1.8 3.4c.6 1.1 1.7 1.8 3 1.8h2.6M12.5 9.5l2 2-2 2M1.5 11.5h2.6c1 0 1.9-.4 2.5-1.2M9.4 5.7c.6-.8 1.5-1.2 2.5-1.2h2.6M12.5 2.5l2 2-2 2" />
            </svg>
            Shuffle
          </button>
          <Link
            href={`/t/${item.slug}`}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-paper px-4 text-sm font-medium text-ink transition hover:bg-white active:scale-[.97]"
          >
            Get the code <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
