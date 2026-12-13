# Contributing a 404 page

Thanks for adding to the lost and found. A template is one folder, and the build checks most of the rules below for you.

## The idea comes first

- **Take techniques, not IP.** No recreations of a specific game, film, brand, mascot or someone else's 404. "A split-flap board" is fine; "the Gotham airport board from Movie X" is not.
- **Credit what inspired you** in `meta.json` (`inspiredBy`). Ideas are borrowed; the code is written from scratch and MIT licensed.
- **It has to work as a 404.** The visitor is lost. Whatever the gimmick, a way home is visible at all times.

Not sure an idea fits? Open a "Template idea" issue first.

## What goes in the folder

```
templates/<slug>/          kebab-case, e.g. floor-404
  meta.json                name, description, labels, props, credits
  404.html                 the HTML version, one self-contained file
  NotFound.tsx             the React version (also used by the Next.js install)
  NotFound.css             optional, if the React version needs a stylesheet
  NotFound.tailwind.tsx    optional Tailwind version
  poster.jpg               made by `npm run posters -- <slug>`
```

### meta.json

```json
{
  "name": "Floor 404",
  "description": "One or two sentences: what you see and what you can do.",
  "tier": "medium",
  "vibe": ["retro", "playful"],
  "tech": ["css"],
  "interaction": "playable",
  "deps": [],
  "devDeps": [],
  "added": "2026-12-13",
  "props": [
    { "name": "homeHref", "default": "\"/\"", "description": "Where the way home goes." }
  ],
  "inspiredBy": [{ "label": "What gave you the idea", "url": "https://…" }]
}
```

The allowed `tier`, `vibe`, `tech` and `interaction` values are in [`lib/labels.json`](lib/labels.json). Need a new one? Add it there in the same PR and say why. `deps` are npm packages the React version needs; `devDeps` is for their types.

## How templates are built

Look at an existing template of the same tier before starting. They all follow the same pattern:

- **Scope all CSS** under `.nf-<slug>` on one wrapper element. Nothing global except `body { margin: 0; }` in the HTML file.
- **Settings live in `const CONFIG = {...}`** at the top of the HTML script (`homeHref`, `title`, `links`, …). The React version takes the same things as props with the same defaults.
- **Share the logic.** Write the behaviour as one plain function, `myTemplate(root, options) => cleanup`. The HTML file calls it once; the React version calls it in `useEffect` and returns the cleanup.
- **Share the CSS.** The React version renders the exact same CSS string in a `<style>` tag (`const css = \`…\``), so the two never drift.
- **Survive Tailwind's reset.** Many installs run Tailwind, which resets headings, lists and links. Set `font-weight`, `margin`, `list-style` and `text-decoration` explicitly wherever they matter.
- **Big libraries come from a CDN** in the HTML version (pinned version, e.g. jsDelivr) and from npm in the React version.

## The quality bar

Every template must pass all of these before it's merged:

- [ ] The `<h1>` and a Home link are real HTML, visible at first paint, and still there with JavaScript off.
- [ ] Everything can be reached and used with a keyboard, with a visible focus style. Text contrast meets WCAG AA.
- [ ] `prefers-reduced-motion: reduce` gives a calm or static version.
- [ ] Touch works, and nothing overflows sideways at 375px wide.
- [ ] Animation stops when it isn't needed (settled physics, hidden tab), and the React cleanup removes every listener, timer and frame.
- [ ] Canvas and WebGL cap the device pixel ratio at 2.
- [ ] Weight: CSS-only under 10 KB gzipped, canvas under 25 KB; anything heavier lists its dependencies.
- [ ] `404.html` has `<meta name="robots" content="noindex">`.
- [ ] No tracking, no network calls except pinned CDN libraries.

## Checking your work

```sh
npm install
npm run dev                         # also builds the templates and reports problems
```

Then:

1. Open `http://localhost:3000/t/<slug>` and try the preview at desktop and mobile sizes.
2. Open `http://localhost:3000/anything?nf=<slug>` to see the React version as this site's own 404.
3. Turn on reduced motion in your OS and look again.
4. Make the poster: `npm run posters -- <slug>` (needs Chrome or Edge, with the dev server running).
5. Run `npm run lint` and `npx tsc --noEmit`.

`npm run templates` (which runs before `dev` and `build`) checks every `meta.json` and the required markup, and lists all problems at once.

## Opening the pull request

One template per PR. Fill in the checklist in the PR description; a short screen recording of the interaction helps a lot.
