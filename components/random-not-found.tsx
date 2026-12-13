"use client";

import Link from "next/link";
import { lazy, Suspense, useSyncExternalStore } from "react";
import { pages } from "@/lib/not-found-pages";

// The site's own 404 is a random page from the library, using the real React components.
// `?nf=<slug>` on any missing URL picks a specific one.
let pick: ((typeof pages)[number] & { Component: ReturnType<typeof lazy> }) | undefined;
function choose() {
  if (!pick) {
    const wanted = new URLSearchParams(window.location.search).get("nf");
    const page = pages.find((p) => p.slug === wanted) ?? pages[Math.floor(Math.random() * pages.length)];
    pick = { ...page, Component: lazy(page.load) };
  }
  return pick;
}
const subscribe = () => () => {};

export function RandomNotFound() {
  // Client-only pick (the server renders nothing), kept for the rest of the page load.
  const page = useSyncExternalStore(subscribe, choose, () => null);
  if (!page) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-auto">
      <Suspense>
        <page.Component />
      </Suspense>
      <Link
        href={`/t/${page.slug}`}
        className="fixed right-4 bottom-4 z-10 rounded-full bg-black/75 px-3.5 py-2 font-mono text-[11px] text-white backdrop-blur transition hover:bg-black"
      >
        This 404 is <span className="text-accent">{page.name}</span>, get the code →
      </Link>
    </div>
  );
}
