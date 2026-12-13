// Reads /templates/<slug>/ and writes everything the site serves:
//   lib/templates.json   metadata + code (+ highlighted HTML) for the pages
//   public/preview/*.html  the HTML variant, with a shim so links don't escape the iframe
//   public/r/*.json      shadcn registry items (npx shadcn add <url>)
//   lib/not-found-pages.ts  lazy imports of every React variant, for the site's own 404
//   public/r/registry.json  the registry index (shadcn search / list)
//   public/posters/*.jpg    gallery and social images (made by `npm run posters`)
// It also checks every template against the rules in CONTRIBUTING.md and lists all problems at once.
// ponytail: runs before dev/build only; re-run `npm run templates` after editing a template.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { codeToHtml } from "shiki";

const root = process.cwd();
const templatesDir = path.join(root, "templates");
const previewDir = path.join(root, "public", "preview");
const registryDir = path.join(root, "public", "r");
const posterDir = path.join(root, "public", "posters");
const tierOrder = { simple: 0, medium: 1, advanced: 2 };
const labels = JSON.parse(fs.readFileSync(path.join(root, "lib", "labels.json"), "utf8"));
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");

// Returns a list of problems with one template (empty when it's fine).
function check(slug, meta, html, tsx) {
  const problems = [];
  const need = (ok, msg) => ok || problems.push(msg);
  const isList = (v) => Array.isArray(v) && v.length > 0;
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug), "folder name must be kebab-case, like floor-404");
  for (const key of ["name", "description"]) need(typeof meta[key] === "string" && meta[key].trim(), `meta.json needs a "${key}"`);
  need(meta.tier in labels.tier, `"tier" must be one of: ${Object.keys(labels.tier).join(", ")}`);
  for (const key of ["vibe", "tech"]) {
    need(isList(meta[key]) && meta[key].every((v) => v in labels[key]), `"${key}" must be a non-empty list from: ${Object.keys(labels[key]).join(", ")}`);
  }
  need(meta.interaction in labels.interaction, `"interaction" must be one of: ${Object.keys(labels.interaction).join(", ")}`);
  need(Array.isArray(meta.deps), `"deps" must be a list (use [] for none)`);
  need(/^\d{4}-\d{2}-\d{2}$/.test(meta.added ?? ""), `"added" must be a date like 2026-12-13`);
  need(isList(meta.props) && meta.props.every((p) => p.name && p.default !== undefined && p.description), `"props" needs at least homeHref, each with name, default and description`);
  need(isList(meta.inspiredBy) && meta.inspiredBy.every((i) => i.label && /^https?:\/\//.test(i.url)), `"inspiredBy" needs at least one { label, url } credit`);
  if (html) {
    need(/<meta name="robots" content="noindex"/.test(html), `404.html needs <meta name="robots" content="noindex">`);
    need(/<h1[\s>]/.test(html), "404.html needs an <h1> in the markup");
    need(/const CONFIG = \{/.test(html), "404.html needs a `const CONFIG = {...}` with its settings");
  }
  if (tsx) need(/export default function NotFound\(/.test(tsx), "NotFound.tsx needs `export default function NotFound(...)`");
  return problems;
}

const NEXT_PAGE = `import NotFound from "@/components/not-found/NotFound";

export default function NotFoundPage() {
  return <NotFound />;
}
`;

// Runs inside the gallery's iframes (and poster shots): fake a missing URL, keep links and forms in place.
const PREVIEW_SHIM = `<script>
if (window.top !== window || location.search === "?poster") {
  history.replaceState(null, "", "/blog/2019/the-page-you-wanted");
  history.back = () => {};
  const toast = (msg) => {
    const el = Object.assign(document.createElement("div"), { textContent: msg });
    el.style.cssText = "position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:2147483647;padding:6px 12px;border-radius:999px;background:#111;color:#fff;font:500 12px/1.4 system-ui,sans-serif;pointer-events:none;box-shadow:0 4px 20px rgba(0,0,0,.25)";
    document.body.append(el);
    setTimeout(() => el.remove(), 1400);
  };
  // Bubble phase, so a template that animates before following a link (and so
  // prevents this first click) gets no toast until its real navigation.
  addEventListener("click", (e) => {
    if (!(e.target.closest && e.target.closest("a[href]"))) return;
    if (!e.defaultPrevented) toast("Links are off in the preview");
    e.preventDefault();
  });
  addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); toast("Search is off in the preview"); }, true);
}
</script>`;

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);
const highlight = (code, lang) => codeToHtml(code, { lang, theme: "vesper" });
const file = async (name, code, lang) => ({ name, lang, code, html: await highlight(code, lang) });

fs.rmSync(previewDir, { recursive: true, force: true });
fs.rmSync(registryDir, { recursive: true, force: true });
fs.rmSync(posterDir, { recursive: true, force: true });
for (const dir of [previewDir, registryDir, posterDir]) fs.mkdirSync(dir, { recursive: true });

const nextPage = await file("app/not-found.tsx", NEXT_PAGE, "tsx");
const templates = [];
const registryItems = [];
const errors = [];

for (const slug of fs.readdirSync(templatesDir)) {
  const dir = path.join(templatesDir, slug);
  const html = read(path.join(dir, "404.html"));
  const tsx = read(path.join(dir, "NotFound.tsx"));
  const css = read(path.join(dir, "NotFound.css"));
  const tailwind = read(path.join(dir, "NotFound.tailwind.tsx"));
  let meta = {};
  try {
    meta = JSON.parse(read(path.join(dir, "meta.json")) ?? "null") ?? {};
  } catch (e) {
    errors.push(`templates/${slug}/meta.json is not valid JSON: ${e.message}`);
    continue;
  }
  const problems = [
    ...(html ? [] : ["404.html is missing"]),
    ...(tsx ? [] : ["NotFound.tsx is missing"]),
    ...check(slug, meta, html, tsx),
  ];
  if (problems.length) {
    errors.push(`templates/${slug}:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
    continue;
  }

  const react = [await file("NotFound.tsx", tsx, "tsx")];
  if (css) react.push(await file("NotFound.css", css, "css"));

  const poster = path.join(dir, "poster.jpg");
  if (fs.existsSync(poster)) fs.copyFileSync(poster, path.join(posterDir, `${slug}.jpg`));

  templates.push({
    slug,
    ...meta,
    poster: fs.existsSync(poster),
    weight: zlib.gzipSync(html).length,
    files: {
      html: [await file("404.html", html, "html")],
      react,
      tailwind: tailwind ? [await file("NotFound.tsx", tailwind, "tsx")] : null,
      next: nextPage,
    },
  });

  fs.writeFileSync(path.join(previewDir, `${slug}.html`), html.replace(/<head>/i, `<head>\n${PREVIEW_SHIM}`));

  // shadcn projects run Tailwind, so the registry prefers the Tailwind variant.
  const component = tailwind ?? tsx;
  const registryFiles = [
    { path: `templates/${slug}/NotFound.tsx`, type: "registry:component", target: "components/not-found/NotFound.tsx", content: component },
    ...(css && !tailwind ? [{ path: `templates/${slug}/NotFound.css`, type: "registry:file", target: "components/not-found/NotFound.css", content: css }] : []),
    { path: `templates/${slug}/not-found-page.tsx`, type: "registry:page", target: "app/not-found.tsx", content: NEXT_PAGE },
  ];
  const item = {
    name: slug,
    type: "registry:block",
    title: meta.name,
    description: meta.description,
    dependencies: meta.deps,
    ...(meta.devDeps && { devDependencies: meta.devDeps }),
    files: registryFiles,
  };
  fs.writeFileSync(path.join(registryDir, `${slug}.json`), JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry-item.json", ...item }, null, 2));
  registryItems.push({ ...item, files: registryFiles.map((f) => ({ ...f, content: undefined })) });
}

if (errors.length) {
  console.error(`templates: ${errors.length} template${errors.length > 1 ? "s" : ""} need fixing\n\n${errors.join("\n\n")}\n`);
  process.exit(1);
}

fs.writeFileSync(
  path.join(registryDir, "registry.json"),
  JSON.stringify({ $schema: "https://ui.shadcn.com/schema/registry.json", name: "lost-and-found", homepage: siteUrl, items: registryItems }, null, 2),
);

templates.sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier] || a.name.localeCompare(b.name));
fs.mkdirSync(path.join(root, "lib"), { recursive: true });
fs.writeFileSync(path.join(root, "lib", "templates.json"), JSON.stringify(templates));
fs.writeFileSync(
  path.join(root, "lib", "not-found-pages.ts"),
  `// Generated by scripts/build-templates.mjs. Do not edit.
import type { ComponentType } from "react";

export const pages: { slug: string; name: string; load: () => Promise<{ default: ComponentType }> }[] = [
${templates.map((t) => `  { slug: ${JSON.stringify(t.slug)}, name: ${JSON.stringify(t.name)}, load: () => import("@/templates/${t.slug}/NotFound") },`).join("\n")}
];
`,
);
console.log(`templates: built ${templates.length} (${templates.map((t) => t.slug).join(", ")})`);
