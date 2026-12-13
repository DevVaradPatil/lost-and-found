"use client";

import { useEffect, useRef } from "react";

type Link = { label: string; href: string };
type Props = {
  homeHref?: string;
  title?: string;
  /** What `ls` lists and `cd` can go to. */
  links?: Link[];
};

const LINKS: Link[] = [
  { label: "Blog", href: "/blog" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

// A tiny shell: boot log, then help / ls / cd / home / pwd / whoami / clear,
// with Tab completion and ↑↓ history.
function kernelPanic(root: HTMLElement, { homeHref, links }: { homeHref: string; links: Link[] }) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const log = root.querySelector(".log")!;
  const out = root.querySelector(".out")!;
  const input = root.querySelector("input")!;
  const timers: number[] = [];
  const history: string[] = [];
  let at = 0;

  let path = location.pathname;
  try { path = decodeURI(path); } catch {}
  const places = links.map((l) => ({ ...l, name: l.label.toLowerCase().replace(/\s+/g, "-") }));
  const COMMANDS = ["help", "ls", "cd", "home", "pwd", "whoami", "clear", "sudo"];

  function print(text: string | (string | Node)[], cls?: string) {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    if (typeof text === "string") p.textContent = text;
    else p.append(...text);
    log.append(p);
    out.scrollTop = out.scrollHeight;
  }
  function go(href: string) {
    // Click a real link so the browser (and any router or preview) handles it.
    const a = Object.assign(document.createElement("a"), { href });
    a.hidden = true;
    root.append(a);
    a.click();
    a.remove();
  }
  function link(place: Link & { name: string }) {
    return Object.assign(document.createElement("a"), { href: place.href, textContent: `${place.name}/` });
  }

  function run(line: string): void {
    const [cmd = "", ...args] = line.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase().replace(/\/$/, "");
    switch (cmd.toLowerCase()) {
      case "": return;
      case "help":
        return [
          "available commands:",
          "  ls           list places you can go",
          "  cd <place>   go there",
          "  home         back to the homepage",
          "  pwd          where am I",
          "  whoami       who are you, anyway",
          "  clear        clear the screen",
        ].forEach((t) => print(t));
      case "ls":
        return print(places.flatMap((p, i) => (i ? ["  ", link(p)] : [link(p)])));
      case "pwd":
        return print(path);
      case "whoami":
        return print("a visitor who took a wrong turn. it happens.");
      case "clear":
        log.replaceChildren();
        return;
      case "sudo":
        return print("nice try. this incident will be reported.", "err");
      case "home": case "exit": case "logout":
        print(`→ ${homeHref}`, "dim");
        timers.push(window.setTimeout(() => go(homeHref), 250));
        return;
      case "cd": {
        if (!arg || arg === "~" || arg === "/" || arg === "..") return run("home");
        const place = places.find((p) => p.name === arg || p.href.replace(/^\/|\/$/g, "").toLowerCase() === arg);
        if (!place) return print(`cd: no such place: ${arg}. try 'ls'.`, "err");
        print(`→ ${place.href}`, "dim");
        timers.push(window.setTimeout(() => go(place.href), 250));
        return;
      }
      default:
        return print(`${cmd}: command not found. try 'help'.`, "err");
    }
  }

  function complete() {
    const value = input.value;
    const cd = /^cd\s+(\S*)$/i.exec(value);
    const word = cd ? cd[1].toLowerCase() : value.trim().toLowerCase();
    const pool = cd ? places.map((p) => p.name) : value.includes(" ") ? [] : COMMANDS;
    const hits = pool.filter((n) => n.startsWith(word));
    if (hits.length === 1) input.value = cd ? `cd ${hits[0]}` : `${hits[0]} `;
    else if (hits.length > 1) print(hits.join("  "), "dim");
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === "Enter") {
      const line = input.value;
      input.value = "";
      print(`guest@404:~$ ${line}`, "dim");
      if (line.trim()) history.push(line);
      at = history.length;
      run(line);
    } else if (e.key === "Tab" && input.value.trim()) {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      at = Math.max(0, Math.min(history.length, at + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = history[at] ?? "";
    }
  }
  // Clicking the screen focuses the prompt, unless you're selecting text or clicking a link.
  function onClick(e: MouseEvent) {
    if (!(e.target as Element).closest("a") && !String(getSelection())) input.focus({ preventScroll: true });
  }

  const boot: [string, string?][] = [
    ["[    0.000000] lostfound 4.0.4 booting", "dim"],
    ["[    0.081142] mounting /routes ............ ok", "dim"],
    [`[    0.163007] resolving ${path}`, "dim"],
    [`[    0.240219] GET ${path} → 404 Not Found`, "err"],
    ["[    0.240220] end trace. nothing to see here.", "dim"],
    ["type 'help' for commands, 'ls' to look around, or 'home' to leave."],
  ];
  boot.forEach(([text, cls], i) => timers.push(window.setTimeout(() => print(text, cls), reduced ? 0 : 200 + i * 230)));

  input.addEventListener("keydown", onKey);
  root.addEventListener("click", onClick);
  // Focus the prompt on desktop, but don't steal focus when embedded in another page.
  if (window.top === window && matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true });

  return () => {
    timers.forEach(clearTimeout);
    input.removeEventListener("keydown", onKey);
    root.removeEventListener("click", onClick);
    log.replaceChildren();
  };
}

export default function NotFound({ homeHref = "/", title = "Kernel panic: page not found", links = LINKS }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => kernelPanic(ref.current!, { homeHref, links }), [homeHref, links]);

  return (
    <div className="nf-kernel" ref={ref}>
      <style>{css}</style>
      <div className="screen">
        <div className="bar"><span>tty1 · guest@404</span><a className="home" href={homeHref}>⏏ home</a></div>
        <div className="out">
          <h1>{title}</h1>
          <div className="log" role="log" aria-live="polite" />
          <div className="prompt">
            <label htmlFor="nf-kernel-cmd">guest@404:~$</label>
            <input id="nf-kernel-cmd" type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" aria-label="Terminal command. Type help for a list of commands." />
          </div>
        </div>
      </div>
    </div>
  );
}

const css = `
.nf-kernel {
  --green: #8cff9e;
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: clamp(.75rem, 4vw, 3rem);
  background: radial-gradient(ellipse at 50% 40%, #121612, #030403 70%);
  color: var(--green);
  font: 400 clamp(13px, 1.6vw, 15px)/1.55 ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace;
  box-sizing: border-box;
}
.nf-kernel *, .nf-kernel *::before, .nf-kernel *::after { box-sizing: border-box; }
.nf-kernel .screen {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(100%, 54rem);
  height: min(82vh, 38rem);
  height: min(82dvh, 38rem);
  border-radius: 22px / 18px;
  background: radial-gradient(ellipse at 50% 45%, #0d1d10, #030704 85%);
  box-shadow: inset 0 0 90px rgba(0, 0, 0, .9), 0 0 0 12px #191b19, 0 0 0 14px #2d302d, 0 40px 90px -30px #000;
  overflow: hidden;
}
/* Scanlines and a faint flicker over everything */
.nf-kernel .screen::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  background: repeating-linear-gradient(0deg, rgba(0, 0, 0, .28) 0 1px, transparent 1px 3px), radial-gradient(ellipse, transparent 55%, rgba(0, 0, 0, .45));
  pointer-events: none;
  animation: nf-kernel-flicker .15s steps(2) infinite;
}
@keyframes nf-kernel-flicker { 50% { opacity: .9; } }

.nf-kernel .bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: .7rem 1.25rem;
  border-bottom: 1px dashed rgba(140, 255, 158, .25);
  color: rgba(140, 255, 158, .65);
  font-size: .85em;
}
.nf-kernel .home { position: relative; z-index: 3; color: var(--green); text-decoration: underline; text-underline-offset: 3px; }
.nf-kernel .out { flex: 1; overflow-y: auto; padding: 1rem 1.25rem 1.5rem; text-shadow: 0 0 6px rgba(140, 255, 158, .5); scrollbar-width: thin; scrollbar-color: rgba(140, 255, 158, .3) transparent; }
.nf-kernel h1 { display: inline-block; margin: 0 0 .75rem; padding: 0 .4rem; background: var(--green); color: #031005; font-size: 1em; font-weight: 700; text-shadow: none; }
.nf-kernel .log p { margin: 0; white-space: pre-wrap; word-break: break-word; }
.nf-kernel .log .dim { opacity: .55; }
.nf-kernel .log .err { color: #ff8a7a; text-shadow: 0 0 6px rgba(255, 120, 100, .5); }
.nf-kernel .log a { position: relative; z-index: 3; color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.nf-kernel .prompt { display: flex; gap: .6em; margin-top: .25rem; }
.nf-kernel .prompt label { flex: none; opacity: .8; }
.nf-kernel input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-shadow: inherit;
  caret-color: var(--green);
  outline: none;
}
.nf-kernel a:focus-visible { outline: 2px solid var(--green); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .nf-kernel .screen::after { animation: none; }
}
`;
