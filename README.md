# Lost & Found

**404 pages worth getting lost on.** An open-source library of 404 pages, from a calm, well-made default to playable,
physics-driven and WebGL ones. Preview them live, then copy the one you like as plain HTML, a React component, or a
Next.js `not-found.tsx`.

**[Browse the library →](https://lost-and-found-opal-tau.vercel.app)**

![Six of the templates: a newspaper, a physics page, a night pond, a departures board, an elevator, and an underwater scroll](public/og.jpg)

Every page keeps its way home visible, works with a keyboard, respects reduced motion, and comes in two versions:

- **HTML**: one self-contained `404.html` for any static host. Edit the `CONFIG` block at the top and drop it in.
- **React**: one `NotFound.tsx` with props, scoped CSS and full cleanup. It's also what the Next.js install uses.

## The templates

| Template | What it is | Needs |
| --- | --- | --- |
| Plain Good | The default: the missing path, site search and a way back | nothing |
| Front Page | A broadsheet reporting your missing page as breaking news | nothing |
| Departures | A split-flap board: your page is cancelled, every other link is on time | nothing |
| Floor 404 | An elevator stopped at a floor that isn't in service | nothing |
| Kernel Panic | A CRT terminal with a working prompt (`help`, `ls`, `cd`) | nothing |
| Lights Out | A dark storeroom you explore with a torch | nothing |
| The Deep | Scroll to dive after the missing page | nothing |
| Dust | "404" made of particles your cursor stirs up | nothing |
| Lost Packet | A tiny runner game | nothing |
| Unplugged | Drag the plug back into the socket to go home | nothing |
| Pond | A night pond: ripples refract the moon and the reflected 404 | nothing (WebGL2) |
| Gravity | The page shakes, then everything falls and you can drag it around | `matter-js` |
| Glass | A glass "404" that bends the type behind it | `three`, `@react-three/fiber` |

## Using one

Open a template on the site, pick a tab, and copy. The full [install guide](https://lost-and-found-opal-tau.vercel.app/docs) covers every host.

**Next.js**: save the component as `components/not-found/NotFound.tsx`, then:

```tsx
// app/not-found.tsx
import NotFound from "@/components/not-found/NotFound";

export default function NotFoundPage() {
  return <NotFound />;
}
```

**shadcn CLI**: installs the component, the `not-found.tsx` and any dependencies in one go:

```sh
npx shadcn@latest add https://lost-and-found-opal-tau.vercel.app/r/pond.json
```

Or register the namespace once in `components.json` and use short names:

```json
{ "registries": { "@lostfound": "https://lost-and-found-opal-tau.vercel.app/r/{name}.json" } }
```

```sh
npx shadcn@latest add @lostfound/pond
npx shadcn@latest search @lostfound
```

**Static hosts**: save the HTML version as `404.html` at the root of what you deploy. Vercel, Netlify, GitHub Pages and
Cloudflare Pages serve it for missing paths with a 404 status. For Nginx use `error_page 404 /404.html;`, for Apache
`ErrorDocument 404 /404.html`.

## Running the site locally

Needs Node 20.9 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:3000. `npm run dev` and `npm run build` first run `npm run templates`, which checks every template
and generates the previews, the registry and the site's data. If a template breaks a rule, it lists every problem and stops.

| Command | Does |
| --- | --- |
| `npm run dev` | Templates, then the dev server |
| `npm run build` | Templates, then a production build |
| `npm run templates` | Check templates; write `public/preview`, `public/r`, `lib/templates.json` |
| `npm run posters` | Screenshot every template into `templates/<slug>/poster.jpg` and rebuild `public/og.jpg` (needs the dev server and Chrome or Edge) |
| `npm run lint` | ESLint |

Two optional environment variables:

- `NEXT_PUBLIC_SITE_URL`: the site's public URL, used in metadata, the sitemap and the registry. On Vercel it defaults to the
  production URL.
- `NEXT_PUBLIC_REPO_URL`: the GitHub repo. GitHub links on the site stay hidden until it's set.

Any missing URL on the local site shows a random template as the site's own 404. Add `?nf=<slug>` to pick one, like
`/nothing-here?nf=pond`.

## How it's laid out

```
templates/<slug>/        one folder per template: meta.json, 404.html, NotFound.tsx, poster.jpg
scripts/                 build-templates.mjs (checks and generates), posters.mjs (screenshots)
app/                     the site: gallery, /t/<slug>, /docs, /contribute, sitemap, robots
components/              gallery, preview frame, code panel
lib/labels.json          the allowed tier, vibe, tech and interaction values
```

Generated, not committed: `public/preview/`, `public/r/`, `public/posters/`, `lib/templates.json`, `lib/not-found-pages.ts`.

## Contributing

New templates are very welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the folder layout, the `meta.json` fields and
the quality bar; the build checks most of it for you. Not sure an idea fits? Open a "Template idea" issue first.

One rule above the rest: **take techniques, not IP.** No recreations of a specific game, film, brand or mascot. Credit what
inspired you; write the code yourself.

## License

[MIT](LICENSE). Use the templates anywhere, commercial projects included. Credit is appreciated, not required.
