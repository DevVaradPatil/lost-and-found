# 404 Library: Research & Plan

> Working name: **Lost & Found**, an open-source library of 404 pages you can copy and paste.
> Other names to consider: *Dead Ends*, *404 Club*, *Nowhere*.
> Status: research and planning only. No code yet. Date: 2026-12-13.

---

## 1. What the research found

### Where the good ideas are
| Source | What's there | Takeaway |
|---|---|---|
| **Awwwards** (404 inspiration tag) | WebGL/Three.js 404s: Trionn "3D typography with hold-to-blast", 14islands water distortion, Dave Holloway's WebGL mouse-flow, CUSP, Koto, Empiempi, RedCircle.Life, PRISM's Shinjuku | This is the "next level" tier. Almost all of it is closed-source agency work, and nobody packages it for copy-paste. **That's the gap.** |
| **Dribbble** ("404 page", "404 animation") | Cursor-following Rive characters, interactive Lottie mini-games (basketball, arcade), "Frozen ice 3D", floating jellies, hamster-wheel "0", diving-board "404", editorial red mega-type, magnifier-in-the-zero | Good *concepts*, but they're only mockups or videos. Nobody ships the code. |
| **Behance** | Mostly static illustration: unplugged cables, robots, browser windows, astronauts | It shows what's generic. These are the clichés we either avoid or make interactive (e.g. the unplugged cable becomes real rope physics). |
| **Brand 404s** (roundups: Colorlib, Webflow, Wix, IONOS, SEJ) | Games (Wendy's burger stacker, Carwow racer, Codecademy, Kualo), parallax (GitHub), personality (LEGO, Pixar), Dropbox's color slider | The best ones are **on-brand and still help you leave**. The criticism of them: games can get in the way of the way out. |
| **CodePen / FreeFrontend / DEV roundups** | CSS/SVG glitch, forklift SVG, looping blur, GSAP SVG pages | Lots of quantity. The licences are unclear and the quality is uneven. |
| **Rive / LottieFiles blogs** | Interactive state-machine 404s (UFO vacuuming the "404", cursor tracking) | Interactive character animation is a trend. It needs a runtime, so it's for later. |

### What already exists (competitors)
| Project | What it does | What it lacks |
|---|---|---|
| **notfoundpages.github.io** (~42 repos, ~1.2k stars) | MIT, raw HTML/CSS, one repo per design, categories Minimal / Terminal / Glass / Animated | No React, Next or Tailwind variants. No 3D or WebGL. You clone a repo, there's no copy button. |
| **21st.dev / shadcn blocks / Untitled UI / Tailkits** | React + Tailwind "not-found" sections, CLI install | All minimal and corporate. No 3D, games or creative pieces. |
| **GitHub lists** (lnfnunes/404-PageNotFound, etc.) | Link galleries or old template dumps | Unmaintained, no previews, no frameworks. |

**Our position:** the *creative* end (3D, shaders, physics, games) **plus** framework-ready code (HTML · React · Next.js · Tailwind) **plus** a live preview and one-click copy. Nobody does all three.

### Technique toolbox (what we'll build with)
- **CSS only:** keyframes, 3D transforms (split-flap, doors), `mask-image` (flashlight), **scroll-driven animations** (`animation-timeline: scroll()`, now in Chrome, Safari 26 and Firefox), `prefers-reduced-motion`, `prefers-color-scheme`.
- **SVG:** inline illustration, `feTurbulence` noise/glitch, path animation.
- **Canvas 2D:** particles sampled from text, verlet rope physics, small games. No dependencies.
- **Physics:** `matter-js` (2D, moves DOM elements), `@react-three/rapier` (3D).
- **WebGL:** raw WebGL / OGL for shaders (ripples, fluid), **three.js** in HTML through an import map, **React Three Fiber + drei** (`MeshTransmissionMaterial`, `Text3D`) in React.
- **Later:** Rive/Lottie characters, WebGPU, GSAP/Motion for timelines.

### Rules we're taking from the research
1. **The way out is always visible.** A Home link sits in the DOM, can be focused, and shows at first paint, even in games and dark rooms.
2. **Show the URL the user typed.** It's personal, cheap (`location.pathname`), and almost nobody does it.
3. **Take the technique, never the IP.** No Star Wars, no Space Invaders, no brand mascots. Original art, drawn in code.
4. **We write all our own code.** Many CodePen and 21st.dev items have unclear licences, so we take ideas only.

---

## 2. The first 13 templates

Each one is **heavily inspired, never a copy**. They're ordered from simple to most ambitious. One of them (#1) is the deliberately "generic but excellent" default.

| # | Name | Tier | Vibe | Technique | Deps |
|---|---|---|---|---|---|
| 1 | **Plain Good** (default) | Simple | Minimal | CSS | 0 |
| 2 | **Front Page** | Simple | Editorial / print | CSS + SVG noise | 0 |
| 3 | **Departures** | Medium | Typographic / transit | CSS 3D + JS | 0 |
| 4 | **Floor 404** | Medium | Skeuomorphic | CSS + JS | 0 |
| 5 | **Lights Out** | Medium | Dark / mystery | CSS mask + SVG | 0 |
| 6 | **Kernel Panic** | Medium | Retro / dev | CSS + JS | 0 |
| 7 | **The Deep** | Medium | Illustrated | CSS scroll-driven + SVG | 0 |
| 8 | **Dust** | Medium | Generative | Canvas 2D | 0 |
| 9 | **Unplugged** | Advanced | Playful | Canvas 2D verlet physics | 0 |
| 10 | **Gravity** | Advanced | Playful / chaos | matter-js | 1 |
| 11 | **Lost Packet** | Advanced | Pixel game | Canvas 2D game | 0 |
| 12 | **Pond** | Advanced | Calm / shader | WebGL ripple sim | 0 |
| 13 | **Glass** (3D flagship) | Advanced | 3D / premium | three.js · R3F · drei | 3 |

### 1. Plain Good (the default)
- **See:** A large tabular "404", one human sentence, the requested path in mono (`/blog/old-post`), an optional search box, **Go home** and **Go back** buttons. Light and dark follow the OS. A 300 ms fade-up.
- **Interact:** Focus states only. "Back" appears only when there's same-origin history.
- **Why:** Some people want "just a good one". It's the template people will copy most, so it has to be flawless.
- **Inspired by:** shadcn and 21st.dev not-found blocks, and Untitled UI's search layout. The path display is our addition.

### 2. Front Page
- **See:** A broadsheet newspaper. Masthead *The Daily Request*, today's date, headline **"PAGE VANISHES WITHOUT A TRACE"**, and a subhead quoting the real path ("Last seen at `/pricing-old`…"). Witty columns, a halftone "photo" of an empty picture frame (CSS halftone), paper grain from SVG noise. A **Classifieds** column holds links to the site's sections.
- **Interact:** The page drops onto the "table" with a slight rotation and settles. Prints nicely.
- **Inspired by:** Dribbble's editorial mega-type 404s, and the print-design revival.

### 3. Departures
- **See:** A dark airport split-flap board. The top row reads `/your-path → 404 · CANCELLED` and blinks. The other rows are your site's sections as "destinations" with gates and "ON TIME".
- **Interact:** On load every character flips through the alphabet before settling (CSS 3D `rotateX` flaps). Each row is a link, and hovering re-flips it. Clack sound is optional and off by default.
- **Inspired by:** Dribbble's travel 404s (TripForge), the "cancelled flight" metaphor, and Solari boards. It also works as navigation.

### 4. Floor 404
- **See:** A brushed-steel elevator interior. The floor display reads **404** with a small plaque: *"This floor is not in service."* The button panel has floors labelled with your site's sections.
- **Interact:** Press a floor. The button lights, the display counts toward that floor, the doors slide shut, then it navigates. They're real buttons, so keyboard use is free.
- **Inspired by:** the skeuomorphic revival on Dribbble, and the "404 as a hub to real content" idea (Outgrow's quiz).

### 5. Lights Out
- **See:** A pitch-black page. Your cursor or finger is a **flashlight cone** (CSS `mask-image` radial gradient that follows the pointer). Sweeping it reveals a hand-drawn SVG room: dusty shelves, a pair of cat eyes that blink, "404" chalked on the wall, and a hidden door marked *way home*.
- **Interact:** Explore. A **light switch** in the corner floods the room with light (a nice reveal), and doubles as the accessible or reduced-motion path. The Home link is always visible.
- **Inspired by:** reactive-cursor 404s on Awwwards (CUSP, Advanced Team), flashlight CodePens, and Dribbble's hidden-scene shots.

### 6. Kernel Panic
- **See:** A curved CRT: scanlines, phosphor bloom, faint flicker. A boot log types out `GET /your-path … 404 NOT_FOUND`, followed by a joke stack trace.
- **Interact:** **A real prompt.** `help`, `ls` (lists site links from config), `cd blog` (navigates), `home`, `clear`, Tab completion, ↑ history, and a few easter eggs (`sudo` → "nice try").
- **Inspired by:** notfoundpages' Terminal category (theirs are static, ours work) and developer-humour 404s.

### 7. The Deep
- **See:** An ocean surface at the top with an anchor-shaped "404" sinking. **Scrolling is diving.** A depth gauge counts metres, the light fades through ocean zones, and jellyfish and fish move in parallax. At **404 m** an anglerfish's lure lights up the message and a **"Surface ↑"** button.
- **Interact:** Pure CSS scroll-driven animations, with a small JS fallback for the depth counter.
- **Inspired by:** Dribbble's "underwater depths" and "floating jellies" 404s (Kubeshop/Kubefirst), and the scroll-storytelling trend. It shows off modern CSS.

### 8. Dust
- **See:** "404" made of about 4,000 softly glowing particles, drifting.
- **Interact:** The cursor **repels** particles, which swirl and spring back. Click to **explode** and reassemble. Touch works. The text is configurable, so it can spell your brand.
- **Inspired by:** Dave Holloway's WebGL mouse-flow 404, RedCircle.Life, and particle-type experiments. Done in Canvas 2D so it runs everywhere.

### 9. Unplugged
- **See:** A socket on the wall and a cable hanging from the ceiling with its plug dangling. *"404: Lost connection."*
- **Interact:** **Drag the plug.** The cable is a verlet rope that swings and sags realistically. Drop it into the socket: sparks, the screen "powers on", and it redirects home. A **Reconnect** button is the fallback.
- **Inspired by:** the most clichéd Behance 404 (the static unplugged cable), turned into a physical toy. The rope feel comes from Vercel's R3F lanyard badge.

### 10. Gravity
- **See:** A completely normal 404 page… that **breaks** after about 1.5 s. Every heading letter, paragraph word and button falls and piles up at the bottom.
- **Interact:** Drag and throw the pieces. **"Go home" is still a clickable physical object.** A **Fix it** button animates the page back together.
- **Inspired by:** Trionn's "hold-to-blast" type and the classic "page gravity" experiments. Here the page itself is the toy.

### 11. Lost Packet
- **See:** A pixel-art server room. You're a **lost data packet** (a tiny envelope with legs) in an endless runner: jump firewalls, duck under cables, collect "200 OK" coins. HUD shows score and best (stored in localStorage).
- **Interact:** Space or tap to jump. On game over a big **Return home** button. Home stays visible the whole time.
- **Inspired by:** brand game 404s (Wendy's, Carwow, Codecademy, Kualo). Original theme and art, sprites drawn in code, no image assets.

### 12. Pond
- **See:** A night pond under moonlight, with "404" reflected on the water. A paper boat labelled **home** drifts by.
- **Interact:** The cursor or a touch makes **real ripples** (GPU height-field simulation) that distort the reflection. Click the boat to go home.
- **Inspired by:** 14islands' water-distortion 404, Codrops' WebGL fluid and text demos, and Empiempi's WebGL 404.

### 13. Glass (the 3D flagship)
- **See:** A chunky **3D "404" in refractive glass** (`MeshTransmissionMaterial`) floating in a studio light setup, with chromatic aberration. Large "PAGE NOT FOUND" type behind it bends through the glass.
- **Interact:** The mouse tilts the scene. **Press and hold** to charge: it vibrates and glows, then **shatters** into shards. Let go and the shards fly back and reassemble.
- **Built with:** React: `three` + `@react-three/fiber` + `@react-three/drei`. HTML: three.js from a CDN import map.
- **Inspired by:** Trionn's hold-to-blast 3D type, Dribbble's "Frozen ice 3D" and crystal-green 404s, and the CUSP and Koto WebGL 404s.

### Backlog (next wave)
Moved and expanded in **section 5, Next wave candidates**.

---

## 3. How every template is delivered

### One shared config, every template
Every template takes the same small config, so swapping designs costs nothing:
```
homeHref   = "/"
title      = "Page not found"
message    = "…"
links      = [{ label: "Blog", href: "/blog" }, …]   // used by Departures, Floor 404, Kernel Panic, Front Page
```
In HTML it's a `const CONFIG = {…}` at the top of the script. In React it's props.

### Variants per template
| Variant | What the user gets |
|---|---|
| **HTML** | One self-contained `404.html` (inline CSS/JS; CDN imports only for three/matter). Drops into GitHub Pages, Netlify, Vercel static, Nginx or Apache. |
| **React** | One `NotFound.tsx` (+ `.css` when needed). `'use client'`, SSR-safe, cleans up on unmount. |
| **Next.js** | The same React file plus an `app/not-found.tsx` snippet (3D ones use `next/dynamic` with `ssr:false`). |
| **Tailwind** | A toggle on templates where styling is mostly layout (Plain Good, Front Page, Floor 404…). Canvas and WebGL ones don't need it. |
| **CLI** | `npx shadcn@latest add https://<site>/r/<slug>.json`. A shadcn-compatible registry generated from the same files. |

Vue and Svelte are left out until someone asks.

### Quality bar (every template must pass)
- `<h1>` and the Home link exist in HTML at first paint. They can be focused with the keyboard, contrast is AA, and they still work without JS.
- `prefers-reduced-motion` gives a calm or static version.
- Touch works. Pauses when the tab is hidden. Canvas/WebGL device pixel ratio is capped at 2.
- Weight budget: CSS templates < 10 KB, canvas < 25 KB, 3D lists its deps clearly.
- The HTML variant includes `<meta name="robots" content="noindex">`.
- MIT licence, and an "Inspired by" credit on the template's page.

---

## 4. The library website (UI plan)

**Look:** a quiet "museum wall". Near-black background, mono labels, generous spacing, so the templates are the only colourful thing on screen.

### Pages
1. **Home `/`**
   - Hero: *"This page exists. These don't."* A large framed **live** template with a **Shuffle** button that cycles through random ones.
   - Below it, the gallery.
2. **Gallery** (on the home page)
   - Grid of cards. Each card shows a **poster image**. On hover it plays a short looping **muted video**, and only the hovered card loads a live iframe, so we never run 20 WebGL canvases at once.
   - Card: name, vibe and technique chips, weight badge (`0 deps · 6 KB` / `three.js · 3 deps`), framework icons (HTML · React · Next · TW).
3. **Template page `/t/<slug>`**
   - **Live preview** (sandboxed iframe) with a toolbar: Replay · Fullscreen · Desktop / Tablet / Mobile width · Reduced-motion toggle · Open in new tab.
   - **Get the code** panel: tabs **HTML | React | Next.js**, a CSS ↔ Tailwind toggle where it applies, a file list, **Copy** on each file plus **Copy all**, the `npm i …` line, and the `npx shadcn add …` one-liner.
   - Config table (props), checklist badges (Reduced motion ✓ · Keyboard ✓ · No-JS ✓ · Weight), "Inspired by" credits, and GitHub links (source, report issue).
   - ← / → keys move to the previous or next template.
4. **Install guide `/docs`**: where a 404 goes on each host (Next `not-found.tsx`, GitHub Pages and Netlify `404.html`, Vercel, Nginx `error_page`, Apache `ErrorDocument`) and how to make sure a real 404 *status* is returned.
5. **Contribute `/contribute`**: the quality bar as a checklist, plus a PR template.
6. **The site's own 404** shows a random template from the library. It's the best demo.

### Search & filters
- A sticky bar with a **search box** (`/` or `Ctrl+K` to focus) and filter chips:
  - **Vibe:** Minimal · Playful · Retro · Dark · Editorial · Illustrated · 3D
  - **Tech:** CSS only · SVG · Canvas · WebGL · Three.js · Physics
  - **Interaction:** Static · Ambient · Cursor-reactive · Playable
  - **Framework:** HTML · React · Next.js · Tailwind
  - **Sort:** Newest · Lightest · A–Z
- Filters are kept in the URL (`?tech=canvas&vibe=playful`) so a filtered view can be shared.
- Search is a plain in-memory filter over each template's metadata. At under 200 templates there's no need for Algolia or a fuzzy-search library.

### Repo & stack
```
/templates/<slug>/
    meta.json        # name, tier, vibe, tech, interaction, deps, inspiredBy, author
    404.html         # HTML variant (also what the preview iframe shows)
    NotFound.tsx     # React variant
    NotFound.css     # only if needed
    poster.webp, preview.webm
/app/                # Next.js (App Router) + Tailwind site, statically exported
/scripts/build.ts    # reads /templates → search index + shadcn registry JSON + /public/preview/*
```
- One open-source repo, MIT. The site deploys to Vercel (or GitHub Pages, since it's static).
- **Single source of truth:** the preview iframe *is* the HTML variant, so what you see is exactly what you copy.

### Build order
1. **Phase 1:** the site skeleton plus three templates that test the whole pipeline: **Plain Good** (CSS), **Dust** (canvas), **Glass** (R3F). If those three work end to end (preview, copy, Next, CLI), the rest is just content.
2. **Phase 2:** the remaining 10 templates.
3. **Phase 3:** registry and CLI, contribute flow, posters and videos, README, launch.

---

## 5. Next wave candidates

Researched after launch (December 2026). Each one fills a gap in the first 13: a missing vibe (handmade, risograph, character, tactile), a missing input (sound, phone tilt, the URL itself as a seed) or a newer platform feature (view transitions, `linear()` springs, WebGPU). Same rules as before: way home always visible, reduced motion respected, techniques not IP.

| # | Name | Tier | Vibe | Technique | Deps | Fills the gap |
|---|---|---|---|---|---|---|
| 14 | **Missing Poster** | Simple | Handmade / print | CSS + pointer drag | 0 | Handmade look; links you physically tear off |
| 15 | **Receipt** | Simple | Editorial / print | CSS | 0 | Cheapest possible joke, thermal-print look |
| 16 | **Riso** | Simple | Risograph / print | CSS + SVG filters, `@property` | 0 | 2026 print trend; personalisation without JS |
| 17 | **Peekaboo** | Medium | Character / clay | SVG + CSS `linear()` springs | 0 | First mascot; eyes follow the cursor |
| 18 | **Lost & Found Box** | Medium | Illustrated / tactile | CSS + pointer drag | 0 | The library's namesake page |
| 19 | **Labyrinth** | Medium | Retro / generative | Text (ASCII) + JS | 0 | Every missing URL gets its own maze |
| 20 | **No Signal** | Medium | Retro / analog TV | Canvas noise + SVG displacement + Web Audio | 0 | Analog, not terminal; optional sound |
| 21 | **Side B** | Advanced | Music / tactile | CSS + Web Audio | 0 | First page built around sound |
| 22 | **Marble Run** | Advanced | Playful / mobile | Canvas + device tilt | 0 | First phone-native input |
| 23 | **Marbling** | Advanced | Generative / craft | WebGL (mathematical marbling) | 0 | Craft generative, unlike Dust's particles |
| 24 | **Under Construction** | Advanced | 3D diorama | three.js · R3F · rapier | 3–4 | A second, warmer 3D flagship |
| 25 | **Sandcastle** | Advanced | Generative / frontier | WebGPU compute, canvas fallback | 0 | The WebGPU showcase |

**Build first:** 14, 17, 18, 19 and 22. They're cheap or medium, cover the biggest gaps (handmade, a character, the namesake, URL-seeded, phone-native) and need no dependencies.

### 14. Missing Poster
- **See:** A photocopied "MISSING" flyer taped to a wall: *"LOST: one page. Answers to /blog/2019/the-page-you-wanted. Last seen: a moment ago."* A smudged halftone "photo" of a blank page. Tear-off tabs along the bottom.
- **Interact:** Each tab is a link (Home, Blog, Docs, Contact) written vertically. **Drag a tab down to tear it off**: it rips along a perforated edge and falls, then navigates. Click works too. Torn tabs leave a gap.
- **Inspired by:** street lost-pet posters and the 2026 "messy, made by humans" illustration trend. Uses the real path, rule #2.

### 15. Receipt
- **See:** A thermal printer feeds out a receipt: *"ORDER #404, 1 × page_you_wanted: OUT OF STOCK"*, then line items for each real section with prices like "Blog: free".
- **Interact:** The receipt prints line by line (CSS steps). Each line item is a link. A dashed "tear here" Home link sits at the bottom. Hover makes the paper curl slightly.
- **Inspired by:** receipt-style order confirmations; the joke is in the copy.

### 16. Riso
- **See:** A two-colour risograph poster of a huge "404", fluorescent pink over blue, with grain and slightly off registration.
- **Interact:** Pick the ink drums (three colour swatches, radio buttons) and the poster re-prints in the new pair. The misregistration drifts with the cursor. **No JS for the colours**: `:has()` on the radio buttons plus `@property` transitions.
- **Inspired by:** risograph zines and Dropbox's personalisable error illustrations ("colour slider" in the old backlog).

### 17. Peekaboo
- **See:** An original clay-style blob character peeking over the top edge of a giant "404". Its eyes follow the cursor.
- **Interact:** Poke it: it squashes, giggles (visual only) and points at the Home button with a springy arm (`linear()` spring easing). Ignore it for a while and it falls asleep. On touch it follows your last tap.
- **Inspired by:** Hakim El Hattab's cursor-following eyes and claymorphism. Character design entirely our own, drawn in SVG.

### 18. Lost & Found Box
- **See:** A cardboard lost-property box on a counter, labelled "LOST & FOUND". Items spill out: an umbrella, one glove, a key ring, a scarf, each with a paper tag.
- **Interact:** **Rummage**: drag items out of the box to read their tags; each tag is a real section ("Glove → Docs"). The page you wanted isn't in there, and a note at the bottom of the box says so, with the Home link.
- **Inspired by:** our own name. The obvious signature template for the library.

### 19. Labyrinth
- **See:** An ASCII maze drawn in monospace characters, with `@` at the entrance and `⌂` (home) at the exit.
- **Interact:** Arrow keys or swipe to walk. **The maze is seeded from the URL path**, so every missing URL gets its own maze, and the same URL always gives the same one. Characters shuffle in a short glyph animation as it generates. A "Skip the maze" link goes straight home.
- **Inspired by:** Andreas Gysin's procedural ASCII work (technique credit) and a "404 maze" write-up on Medium. About 3 KB, text only.

### 20. No Signal
- **See:** An old CRT television showing static and a "NO SIGNAL" card.
- **Interact:** Turn the channel dial (drag or scroll). Each channel is a section and shows its name on a test card; channel 4 is Home. Static between channels is canvas noise warped by an SVG displacement filter. **Sound is off by default**: a speaker toggle turns on a Web Audio hiss and click.
- **Inspired by:** VHS/glitch pages (old backlog "VHS Glitch"), reworked so it's analog TV rather than another terminal.

### 21. Side B
- **See:** A turntable with a record labelled "404: Side B". The sleeve's tracklist is your links.
- **Interact:** The record spins; **drag it to scratch**, with a synthesised Web Audio scratch sound (no audio files). Drop the needle on a track to navigate. Muted until the first interaction, per autoplay rules.
- **Inspired by:** old backlog "Spin the record". The first page in the library built around sound.

### 22. Marble Run
- **See:** A wooden tilt maze shaped like "404", with a steel marble and a hole marked Home.
- **Interact:** **On phones, tilt the device** (DeviceOrientation, with the iOS permission prompt behind a "Tilt to play" button). On desktop the board tilts toward the cursor. Roll the marble into Home to go there; other holes are labelled with sections.
- **Inspired by:** wooden labyrinth toys. The library's first phone-native input.

### 23. Marbling
- **See:** Ink floating on water: drops of colour dropped onto a tray, and the "404" printed out of them like Turkish ebru paper.
- **Interact:** Click to drop ink, drag to comb it into patterns. Uses closed-form "mathematical marbling" transforms (Jaffer and Lu), so it's crisp and cheap, not a fluid sim. A **Print it** button freezes the pattern.
- **Inspired by:** the old "Ink" backlog idea, moved away from a generic fluid sim so it doesn't overlap with Pond.

### 24. Under Construction
- **See:** A low-poly 3D diorama of a building site at golden hour. A crane lifts blocks shaped like 4, 0 and 4.
- **Interact:** Orbit the scene; click a block to drop it and the crane fetches it again (rapier physics). A hard-hat sign holds the Home link in the DOM.
- **Inspired by:** the old backlog idea and the "site under construction" GIF era, made warm and tactile.

### 25. Sandcastle
- **See:** "404" built as a sandcastle on a beach. Waves roll in.
- **Interact:** Brush it with the cursor and the sand slides (falling-sand automaton); waves slowly erode it, and it rebuilds when you leave. **WebGPU compute** where available, with a smaller canvas 2D fallback.
- **Inspired by:** WebGPU sand simulations shared on CodePen in 2026 and Codrops' WebGPU tutorials. The library's showcase for the newest GPU API.

### Platform features worth trying along the way
- `linear()` easing for springs (Peekaboo, Missing Poster), `@starting-style` for entry animations, `sibling-index()` for CSS-only stagger (Receipt), `corner-shape` for tickets and tags (experimental, progressive only), view transitions for state changes (Riso re-print). Chrome-only features are progressive enhancement only: every template must look complete without them.

### Also from the old backlog
- **Weather** (a 404 cloud that rains) is parked: too close to Dust's particles. **Rive character** is parked until a template needs a runtime dependency; Peekaboo covers the character slot in plain SVG.

### Sources for this wave
- [Awwwards: Interactive 404 by IGNITE](https://www.awwwards.com/inspiration/interactive-404-ignite-r-agency) · [Awwwards: Luca Nardi shader 404](https://www.awwwards.com/inspiration/page-404-luca-nardi-portfolio-1) · [Awwwards 404 collection](https://awwwards.com/websites/404-pages)
- [Digital Silk: 30 best 404 pages for 2026](https://www.digitalsilk.com/web-design/web-trends/best-404-pages/) · [EasyWP: interactive 404 pages](https://www.easywp.com/blog/interactive-404-pages) · [Colorlib 2026 roundup](https://colorlib.com/wp/404-error-pages/)
- [Creative Bloq: illustration trends for 2026](https://www.creativebloq.com/art/illustration/messy-meaningful-and-made-by-humans-the-biggest-illustration-trends-for-2026) · [Line25: web design trends 2026](https://line25.com/articles/web-design-trends-2026/) · [UX Planet: lessons from a brutalist 404](https://uxplanet.org/heres-what-happened-when-i-designed-this-404-page-e09be5174ab0)
- [Level Up: 404 maze (Gysin-inspired ASCII)](https://levelup.gitconnected.com/404-maze-26eb26c42775)
- [Chrome: What's new in web UI, I/O 26](https://developer.chrome.com/blog/new-in-web-ui-io26) · [Codrops: persistent WebGPU page transitions](https://tympanus.net/codrops/2026/06/30/building-persistent-page-transitions-with-webgpu-and-vanilla-javascript/) · [Codrops: Shader.se scroll-driven WebGPU](https://tympanus.net/codrops/2026/05/19/80s-business-tech-seamless-scene-transitions-inside-shader-ses-scroll-driven-webgpu-pipeline/)

---

## Sources
- Awwwards 404 inspiration: [Trionn hold-to-blast](https://www.awwwards.com/inspiration/404-page-3d-typography-with-hold-to-blast-trionn-1) · [14islands](https://www.awwwards.com/inspiration/404-14islands-v4) · [Dave Holloway mouse flow](https://www.awwwards.com/inspiration/404-page-with-webgl-mouse-flow-dave-holloway) · [CUSP](https://www.awwwards.com/inspiration/404-error-page-cusp-agency) · [Koto](https://www.awwwards.com/inspiration/404-koto) · [Empiempi](https://www.awwwards.com/inspiration/404-webgl-page-empiempi) · [RedCircle.Life](https://www.awwwards.com/inspiration/404-page-not-found-redcircle-life) · [Shinjuku](https://www.awwwards.com/inspiration/three-js-404-page-the-countenance-of-shinjuku) · [Advanced Team](https://www.awwwards.com/inspiration/advanced-team-404-error-page)
- [Codrops: The architecture behind Trionn (GSAP, Three.js, Web Audio)](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/)
- Dribbble: [404 page](https://dribbble.com/search/404-page) · [404 animation](https://dribbble.com/search/404-animation)
- [Behance: 404 page](https://www.behance.net/search/projects/404%20page)
- Roundups: [Colorlib](https://colorlib.com/wp/404-error-pages/) · [Webflow](https://webflow.com/blog/best-404-pages) · [Wix](https://www.wix.com/blog/best-404-page-design) · [IONOS](https://www.ionos.com/digitalguide/websites/website-creation/cool-and-creative-404-pages-tips-and-examples) · [Creative Bloq](https://www.creativebloq.com/web-design/best-404-pages-812505) · [Search Engine Journal](https://www.searchenginejournal.com/404-page-examples/211154/) · [Digital Silk](https://www.digitalsilk.com/web-design/web-trends/best-404-pages/) · [Speckyboy](https://speckyboy.com/creative-website-404-pages.md)
- Animation tools: [Rive: error pages made with Rive](https://rive.app/blog/8-error-pages-made-with-rive) · [LottieFiles: animated 404 pages](https://lottiefiles.com/blog/design-inspiration/animated-404-pages) · [Codrops fluid demos](https://tympanus.net/codrops/demos/?tag=fluid) · [Vercel: 3D badge with R3F](https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber) · [react-three-rapier](https://www.npmjs.com/package/@react-three/rapier)
- CSS: [Chrome: What's new in web UI (I/O 26)](https://developer.chrome.com/blog/new-in-web-ui-io26) · [Scroll-driven animations in 2026](https://dev.to/nickbenksim/creating-complex-scroll-driven-animations-with-pure-css-in-2026-17l)
- Competitors: [notfoundpages](https://notfoundpages.github.io) · [21st.dev 404 components](https://21st.dev/community/components/s/404-page.md) · [Untitled UI 404 pages](https://untitledui.com/react/marketing/404-pages/not-found-page-05) · [lnfnunes/404-PageNotFound](https://www.github.com/lnfnunes/404-PageNotFound) · [DEV: 35 HTML 404 templates](https://dev.to/stackfindover/35-html-404-page-templates-5bge)
- Brand-game examples: [EasyWP: 11 interactive 404 pages](https://www.easywp.com/?p=4034) · [Atlassian on error pages](https://www.atlassian.com/blog/development/error-pages)
