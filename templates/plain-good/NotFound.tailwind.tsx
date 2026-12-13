"use client";

import { useSyncExternalStore, type FormEvent } from "react";

type Props = {
  homeHref?: string;
  title?: string;
  message?: string;
  /** `{host}` and `{query}` are filled in for you. Pass `null` to hide the search box. */
  searchUrl?: string | null;
};

const button =
  "inline-flex h-11 items-center justify-center rounded-[10px] border px-[18px] text-[15px] font-medium transition hover:border-stone-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-[.98] dark:hover:border-stone-500";

const subscribe = () => () => {};
function currentPath() {
  try { return decodeURI(window.location.pathname); } catch { return window.location.pathname; }
}
const cameFromThisSite = () => window.history.length > 1 && document.referrer.startsWith(window.location.origin);

export default function NotFound({
  homeHref = "/",
  title = "This page doesn't exist",
  message = "It may have moved, or the link might be broken.",
  searchUrl = "https://www.google.com/search?q=site%3A{host}+{query}",
}: Props) {
  // Browser-only values: the server renders the fallback, the client fills them in.
  const path = useSyncExternalStore(subscribe, currentPath, () => "/");
  const canGoBack = useSyncExternalStore(subscribe, cameFromThisSite, () => false);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q")?.toString().trim();
    if (!query || !searchUrl) return;
    window.location.href = searchUrl
      .replace("{host}", encodeURIComponent(window.location.host))
      .replace("{query}", encodeURIComponent(query));
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-stone-50 px-5 py-8 font-sans text-stone-900 antialiased dark:bg-stone-950 dark:text-stone-100">
      <main className="w-full max-w-lg *:transition *:duration-700 *:ease-out *:starting:translate-y-3 *:starting:opacity-0 motion-reduce:*:transition-none">
        <p
          aria-hidden="true"
          className="mb-6 bg-linear-to-b from-stone-900 from-35% to-transparent to-95% bg-clip-text text-[clamp(5.5rem,24vw,9.5rem)] leading-[.8] font-bold tracking-[-.065em] text-transparent tabular-nums select-none dark:from-stone-100"
        >
          404
        </p>
        <h1 className="text-2xl font-semibold tracking-tight delay-75">{title}</h1>
        <p className="mt-2 text-stone-500 delay-150 dark:text-stone-400">
          We looked everywhere for{" "}
          <code className="inline-block max-w-full truncate rounded-md border border-stone-200 px-1.5 align-bottom font-mono text-[.875em] text-stone-900 dark:border-stone-800 dark:text-stone-100">
            {path}
          </code>
          . {message}
        </p>
        {searchUrl && (
          <form role="search" onSubmit={search} className="mt-7 flex gap-2 delay-200">
            <label className="sr-only" htmlFor="nf-q">Search this site</label>
            <input
              id="nf-q"
              name="q"
              type="search"
              placeholder="Search the site…"
              autoComplete="off"
              className="h-11 min-w-0 flex-1 rounded-[10px] border border-stone-200 bg-white px-3.5 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current dark:border-stone-800 dark:bg-stone-900 dark:placeholder:text-stone-400"
            />
            <button type="submit" className={`${button} border-stone-200 dark:border-stone-800`}>Search</button>
          </form>
        )}
        <div className={`flex flex-wrap gap-2 delay-300 ${searchUrl ? "mt-3" : "mt-7"}`}>
          <a
            href={homeHref}
            className={`${button} border-stone-900 bg-stone-900 text-stone-50 hover:border-stone-900 hover:opacity-90 dark:border-stone-100 dark:bg-stone-100 dark:text-stone-950 dark:hover:border-stone-100`}
          >
            Go home
          </a>
          {canGoBack && (
            <button type="button" onClick={() => window.history.back()} className={`${button} border-stone-200 dark:border-stone-800`}>
              Go back
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
