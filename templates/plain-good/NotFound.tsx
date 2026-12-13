"use client";

import { useSyncExternalStore, type FormEvent } from "react";
import "./NotFound.css";

type Props = {
  homeHref?: string;
  title?: string;
  message?: string;
  /** `{host}` and `{query}` are filled in for you. Pass `null` to hide the search box. */
  searchUrl?: string | null;
};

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
    <div className="nf-plain">
      <main className="nf-main">
        <p className="nf-code" aria-hidden="true">404</p>
        <h1 className="nf-title">{title}</h1>
        <p className="nf-lead">
          We looked everywhere for <code className="nf-path">{path === "/" ? "this page" : path}</code>. {message}
        </p>
        {searchUrl && (
          <form className="nf-search" role="search" onSubmit={search}>
            <label className="nf-sr-only" htmlFor="nf-q">Search this site</label>
            <input className="nf-input" id="nf-q" name="q" type="search" placeholder="Search the site…" autoComplete="off" />
            <button className="nf-btn" type="submit">Search</button>
          </form>
        )}
        <div className="nf-actions">
          <a className="nf-btn nf-btn-primary" href={homeHref}>Go home</a>
          {canGoBack && (
            <button className="nf-btn" type="button" onClick={() => window.history.back()}>Go back</button>
          )}
        </div>
      </main>
    </div>
  );
}
