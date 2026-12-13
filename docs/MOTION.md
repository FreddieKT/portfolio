# Motion

Calm and minimal. Motion confirms an action or joins two pages. It never decorates, with one
exception: the home hero (rule 9).

## Tokens (`src/styles/tokens.css`)

| Token | Value | Use |
|---|---|---|
| `--motion-fast` | 150ms | hover, focus, press: color, background, border, opacity |
| `--motion-base` | 200ms | page crossfade, icon rotate/swap |
| `--motion-ambient` | 0.8s | one hover glint on a hero tag; the strip glide takes four (rule 9 only) |
| `--motion-ease` | `cubic-bezier(0.2, 0, 0, 1)` | everything else |
| `--motion-glide` | `cubic-bezier(0.37, 0, 0.63, 1)` | the hero tag light (rule 9 only) |

Under `prefers-reduced-motion: reduce` the durations become 0 and view transitions are off.
`npm test` fails on any hardcoded duration or easing outside `tokens.css`.

## Rules

1. **Never hide content from JS after it paints.** No GSAP-style `set(opacity: 0)` and then fade in.
   That was the iPhone jank root cause (#57).
2. **Page navigation is one native crossfade** (`src/styles/motion.css`, `@view-transition`). No
   per-element entrance on top of it, because stacked fades read as a dim (#50, #51). Don't give the
   sticky header a `view-transition-name`. A named element is a backdrop root, which kills the
   glass blur, and it morphs between its stuck and top states. Identical header pixels already hold
   still in the root crossfade.
3. **Animate opacity and transform only.** Color, background and border transitions are fine on
   hover/focus. Never animate layout (`gap`, `width`, `height`, `margin`), with one exception: a
   click-triggered GSAP height tween on a single panel (the About timeline). That stays rare and
   short (`--motion-slow`).
4. **Focus outlines appear instantly.** Keyboard focus and touch press (`:focus-visible`, `:active`)
   get the same highlight as hover.
5. **Hover only under `@media (hover: hover)`.** On touch screens `:hover` sticks after a tap and
   then shows up in the view-transition snapshot. Only interactive elements get hover styles.
6. **Theme switch is one crossfade.** The toggle wraps the change in `document.startViewTransition`
   and pauses per-element color transitions for that frame (`.theme-switching`), so the page does
   not change color piece by piece. The toggle icon still turns.
7. **GSAP for interactions only.** `src/scripts/motion.ts` registers Flip and builds the easing
   from `--motion-ease` and the duration from `--motion-slow`, so GSAP and CSS feel like one system
   and reduced motion makes both instant. Use it only for user-driven layout changes: the sliding
   sidebar highlight (Flip) and timeline rows growing and shrinking. Never run it at load, and never
   set a hidden start state from JS. Start states are server-rendered or CSS. `npm test` allows GSAP
   imports only from the files in its allowlist. Browsers without cross-document view transitions
   (Firefox today) navigate instantly.
8. **Sticky header: transparent at the top, liquid-glass pill once scrolled.** The pill fades in
   over the first 4rem through a CSS scroll timeline. It follows Apple's "regular" Liquid Glass
   variant: near-neutral tint, blur plus saturation, rim, top specular and sheen (`--glass-*`
   tokens). It has no SVG refraction, because Safari drops `url()` backdrop filters. Under
   `prefers-contrast: more` or reduced transparency it becomes an opaque panel. Never put a
   `filter`, `opacity`, `mask` or `clip-path` on an ancestor of the header. Each of those is a
   backdrop root too.
9. **Ambient exception: the home hero.** It is the only decorative motion on the site:
   - A particle wave behind the hero copy (`public/hero-wave.js`, one canvas, under 9 KB). It draws
     on its own canvas and never hides, moves or fades content. It rises in on load, sends bright
     signals along its rows and a ripple every few seconds, lights up under a mouse pointer, and
     ripples where a visitor presses the hero (never on a link or control). Text stays readable
     because the dots dim near it. It batches its dots into about twenty fills a frame, runs at
     30 fps on phones, and stops while the tab is hidden or the hero is off screen.
   - A soft band of light (`.tag-glide`) that glides across the hero tag strip, 01 to 04, eases
     in and out on `--motion-glide`, then rests off screen. One pass and its rest take four
     `--motion-ambient` steps. Dark mode shows a pale sheen; light mode shows a colourless glare
     (white with a faint grey body), so it adds no colour. Both live in the `--tag-glide` token.
     A tag under a mouse pointer runs a quick glint of the same light every `--motion-ambient`.
     Hover only hides the strip light and never changes its animation, so it never restarts
     mid-pass. It moves by transform only, so it keeps to rule 3.

   Both stop under `prefers-reduced-motion` (the wave draws one still frame). There is no pause
   button: reduced motion is the only way to stop them (a known gap against WCAG 2.2.2, accepted
   for this hero). Without scripts the hero shows the still `public/hero-wave.png`. Do not add
   ambient motion anywhere else, and confirm on a real iPhone before merging changes to it.

## Checking

- `npm test`: token-only timing, `@view-transition` present, every `:hover` gated, no `gsap` or
  `data-animate` on the home page, GSAP imports only from the allowlist, and the rule 9 guards
  (reduced motion, no pause button, a 9 KB script budget, transform and opacity only).
- `node scripts/check-motion.mjs <baseUrl>` (run against `npm run preview`): WebKit (iPhone) and
  desktop Chromium. The view transition runs, the header stays still, and content opacity never drops.
  Chromium's `isMobile` emulation skips view transitions, so it is tested at desktop size, in the new
  headless mode, after prefetch has settled. If the next page still has to be fetched on click,
  headless Chromium often skips the transition. Prefetch is part of what makes navigation smooth.
- Confirm on a real iPhone before merging motion changes. WebKit emulation has missed jank before.
