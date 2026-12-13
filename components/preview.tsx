"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Frame } from "./frame";

const segment = (on: boolean) =>
  `h-8 rounded-full px-3.5 text-xs transition ${on ? "bg-paper text-ink" : "text-muted hover:text-paper"}`;
const pill = "inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-xs transition hover:border-paper/40 active:scale-[.97]";

export function Preview({ slug, name }: { slug: string; name: string }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [run, setRun] = useState(0);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Preview size">
          <button type="button" aria-pressed={device === "desktop"} className={segment(device === "desktop")} onClick={() => setDevice("desktop")}>Desktop</button>
          <button type="button" aria-pressed={device === "mobile"} className={segment(device === "mobile")} onClick={() => setDevice("mobile")}>Mobile</button>
        </div>
        <div className="flex gap-2">
          <button type="button" className={pill} onClick={() => setRun((r) => r + 1)}>
            <span aria-hidden="true">↻</span> Replay
          </button>
          <a className={pill} href={`/preview/${slug}.html`} target="_blank" rel="noopener">
            Open full page <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <div className="grid place-items-center rounded-2xl border border-line bg-ink-2 p-1.5 sm:p-2">
        {device === "desktop" ? (
          <Frame key={`d${run}`} slug={slug} minWidth={1100} title={`${name}, live preview`} className="aspect-[16/10] w-full rounded-xl bg-ink-3" />
        ) : (
          <Frame key={`m${run}`} slug={slug} minWidth={390} title={`${name}, mobile preview`} className="my-6 h-[min(760px,78vh)] w-[390px] max-w-full rounded-[2rem] border-[6px] border-ink-3 bg-ink-3" />
        )}
      </div>
    </div>
  );
}

/** ← / → move between templates. */
export function KeyNav({ prev, next }: { prev?: string; next?: string }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowLeft" && prev) router.push(`/t/${prev}`);
      if (e.key === "ArrowRight" && next) router.push(`/t/${next}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, router]);
  return null;
}
