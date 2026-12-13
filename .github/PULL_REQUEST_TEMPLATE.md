## What this adds

<!-- One template per PR. What does the visitor see, and what can they do? -->

Template: `templates/<slug>/`

## Quality bar

See [CONTRIBUTING.md](../CONTRIBUTING.md#the-quality-bar).

- [ ] The `<h1>` and a Home link are real HTML, visible at first paint, and work with JavaScript off
- [ ] Keyboard works with visible focus; text contrast meets WCAG AA
- [ ] Reduced motion gives a calm or static version
- [ ] Touch works; no sideways overflow at 375px
- [ ] Animation stops when idle or hidden; React cleanup removes listeners, timers and frames
- [ ] Device pixel ratio capped at 2 (canvas / WebGL only)
- [ ] Within the weight budget, or dependencies listed in `meta.json`
- [ ] No tracking or network calls except pinned CDN libraries
- [ ] Inspiration credited in `meta.json`; the idea isn't a recreation of a specific game, brand or mascot
- [ ] `poster.jpg` made with `npm run posters -- <slug>`
- [ ] `npm run lint` and `npx tsc --noEmit` pass

## Screen recording

<!-- Optional, but it really helps review. -->
