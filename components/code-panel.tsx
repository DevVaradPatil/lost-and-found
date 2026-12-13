"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import type { CodeFile, Template } from "@/lib/data";

type Framework = "html" | "react" | "next";
const FRAMEWORKS: [Framework, string][] = [["html", "HTML"], ["react", "React"], ["next", "Next.js"]];

// The visitor's stack is remembered across templates.
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}
function usePref<T extends string>(key: string, options: readonly T[]) {
  const saved = useSyncExternalStore(subscribe, () => localStorage.getItem(key), () => null);
  const set = (value: T) => {
    localStorage.setItem(key, value);
    window.dispatchEvent(new StorageEvent("storage", { key }));
  };
  return [options.find((o) => o === saved) ?? options[0], set] as const;
}

const segment = (on: boolean) =>
  `h-8 rounded-full px-3.5 text-xs transition ${on ? "bg-paper text-ink" : "text-muted hover:text-paper"}`;

export function CodePanel({ slug, files, deps, devDeps }: { slug: string; files: Template["files"]; deps: string[]; devDeps: string[] }) {
  const [framework, setFramework] = usePref("nf-framework", ["html", "react", "next"] as const);
  const [style, setStyle] = usePref("nf-style", ["css", "tailwind"] as const);
  const [active, setActive] = useState(0);
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");

  function pickFramework(f: Framework) {
    setFramework(f);
    setActive(0);
  }
  function pickStyle(s: "css" | "tailwind") {
    setStyle(s);
    setActive(0);
  }

  const component = style === "tailwind" && files.tailwind ? files.tailwind : files.react;
  const shown: CodeFile[] =
    framework === "html" ? files.html
    : framework === "react" ? component
    : [files.next, ...component.map((f) => ({ ...f, name: `components/not-found/${f.name}` }))];
  const file = shown[Math.min(active, shown.length - 1)];
  const install = deps.length ? [`npm i ${deps.join(" ")}`, devDeps.length && `npm i -D ${devDeps.join(" ")}`].filter(Boolean).join("; ") : null;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Framework">
          {FRAMEWORKS.map(([f, name]) => (
            <button key={f} type="button" aria-pressed={framework === f} className={segment(framework === f)} onClick={() => pickFramework(f)}>
              {name}
            </button>
          ))}
        </div>
        {files.tailwind && framework !== "html" && (
          <div className="inline-flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Styling">
            <button type="button" aria-pressed={style === "css"} className={segment(style === "css")} onClick={() => pickStyle("css")}>CSS</button>
            <button type="button" aria-pressed={style === "tailwind"} className={segment(style === "tailwind")} onClick={() => pickStyle("tailwind")}>Tailwind</button>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 text-sm leading-relaxed text-muted">
        {framework === "html" && (
          <Step>
            Save it as <Code>404.html</Code> at your site&rsquo;s root. GitHub Pages, Netlify, Cloudflare Pages and Vercel pick it up
            automatically. On Nginx add <Code>error_page 404 /404.html;</Code>. Settings live in <Code>CONFIG</Code> at the top of the script.
          </Step>
        )}
        {framework === "react" && (
          <>
            {install && <Command text={install} />}
            <Step>
              Add the file{shown.length > 1 ? "s" : ""} to your components, then render <Code>{"<NotFound />"}</Code> on your catch-all
              route, for example <Code>{'<Route path="*" element={<NotFound />} />'}</Code>.
            </Step>
          </>
        )}
        {framework === "next" && (
          <>
            <Command text={`npx shadcn@latest add ${origin || "https://<this-site>"}/r/${slug}.json`} />
            <Step>
              One command installs the {files.tailwind ? "Tailwind version of the " : ""}component{deps.length ? ", its dependencies" : ""} and <Code>app/not-found.tsx</Code>. Or copy the
              files below{install ? <> and run <Code>{install}</Code></> : null}. Next.js sends the 404 status for you.
            </Step>
          </>
        )}
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-[#0e0e10]">
        <div className="flex items-center justify-between gap-3 border-b border-line pr-2">
          <div className="flex min-w-0 overflow-x-auto" role="tablist" aria-label="Files">
            {shown.map((f, i) => (
              <button
                key={f.name}
                type="button"
                role="tab"
                aria-selected={f === file}
                onClick={() => setActive(i)}
                className={`shrink-0 border-r border-line px-4 py-3 font-mono text-xs transition ${
                  f === file ? "bg-white/[.04] text-paper" : "text-muted hover:text-paper"
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
          <CopyButton text={file.code} />
        </div>
        <div className="code-view max-h-[560px] overflow-auto" dangerouslySetInnerHTML={{ __html: file.html }} />
      </div>
    </div>
  );
}

function Step({ children }: { children: ReactNode }) {
  return <p>{children}</p>;
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded border border-line bg-ink-2 px-1.5 py-0.5 font-mono text-[12px] text-paper">{children}</code>;
}

function Command({ text }: { text: string }) {
  return (
    <div className="flex h-11 items-center justify-between gap-3 rounded-lg border border-line bg-ink-2 pr-1.5 pl-3.5 font-mono text-[13px]">
      <code className="truncate text-paper">
        <span className="text-muted select-none">$ </span>
        {text}
      </code>
      <CopyButton text={text} />
    </div>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API refused (permissions, http, embedded browser): fall back to a hidden textarea.
    const area = Object.assign(document.createElement("textarea"), { value: text });
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    setStatus((await copyText(text)) ? "copied" : "failed");
    setTimeout(() => setStatus("idle"), 1600);
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={`h-8 shrink-0 rounded-md px-3 font-mono text-xs transition ${status === "copied" ? "bg-accent text-ink" : "text-muted hover:bg-white/[.06] hover:text-paper"}`}
    >
      <span aria-live="polite">{status === "copied" ? "Copied ✓" : status === "failed" ? "Press Ctrl+C" : "Copy"}</span>
    </button>
  );
}
