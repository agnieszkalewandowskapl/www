# 001 — Add a cross-page view transition between Home and O mnie

- **Status**: TODO
- **Commit**: none (project is not a git repository; stamped 2026-12-03)
- **Severity**: MEDIUM
- **Category**: Missed opportunity (preventing a jarring change / spatial consistency)
- **Estimated scope**: 1 file (`css/components.css`), ~20 added lines. No HTML, no JS, no dependencies.

## Problem

`index.html` and `o-mnie.html` are separate static pages that share an identical shell
(sidebar menu + profile header) and the same stylesheet. Navigating between them is a full
page load: the browser cuts to blank, then every `.stack` child replays the 300ms `enter`
animation, including the sidebar-adjacent profile header that did not change. The shell
flashes and re-animates for no reason.

Current code, `css/components.css:89-99`:

```css
/* ---------- Entrance (once, on load) ---------- */
@keyframes enter { from { opacity: 0; transform: translateY(8px); } }
.stack > * { animation: enter 300ms cubic-bezier(0.23, 1, 0.32, 1) backwards; }
.stack > :nth-child(2) { animation-delay: 50ms; }
.stack > :nth-child(3) { animation-delay: 90ms; }
.stack > :nth-child(4) { animation-delay: 120ms; }
.stack > :nth-child(5) { animation-delay: 140ms; }
.stack > :nth-child(n+6) { animation-delay: 160ms; }
@media (prefers-reduced-motion: reduce) {
  @keyframes enter { from { opacity: 0; } }
}
```

Shell markup that must stay visually fixed across pages: `.page__nav` (`index.html:20`,
`o-mnie.html:20`) and `.profile` (`index.html:33`, `o-mnie.html:33`).

## Target

Opt both pages into cross-document view transitions. The shell keeps its place (named
transition groups); the rest of the page crossfades in 150ms with the project's ease-out
curve. The load-time `enter` animation is suppressed while a view transition is running, so
the two never stack. Where view transitions are unsupported nothing changes (the entrance
still plays as today).

Add this block to `css/components.css`, immediately after the Entrance block (after the
closing `}` of the `prefers-reduced-motion` rule at the end of the file):

```css
/* ---------- Page transition (cross-document, Home <-> O mnie) ---------- */
@view-transition { navigation: auto; }

/* Shell is identical on both pages: keep it in place instead of fading. */
.page__nav { view-transition-name: side-menu; }
.profile   { view-transition-name: profile; }

::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 150ms;
  animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
}

/* Don't replay the load entrance on top of the crossfade. */
html:active-view-transition .stack > * { animation: none; }
```

Notes on the values:
- 150ms / `cubic-bezier(0.23, 1, 0.32, 1)` (the project's existing ease-out, same curve as
  `.stack > *`). Occasional navigation, opacity only, so the short end of the range.
- Only opacity is animated by the root crossfade, so reduced-motion needs no extra rule:
  nothing moves. Do NOT add a rule that disables it.
- No `:hover` is involved, so no hover media gating is needed.

## Repo conventions to follow

- Single hand-written stylesheet layering: `tokens.css` → `base.css` → `components.css`.
  Everything motion-related lives at the bottom of `components.css` under
  `/* ---------- ... ---------- */` section comments. Match that comment style.
- The project does not define easing tokens; the curve is written literally in
  `components.css:91`. Reuse that exact literal (do NOT invent a new token or a new curve).
- Exemplar of the reduced-motion pattern: `components.css:97-99`.

## Steps

1. Open `css/components.css` and append the block from **Target** to the end of the file.
2. Confirm `.page__nav` and `.profile` each occur exactly once per page (they do: one
   `<nav class="page__nav">` and one `<header class="profile">` in each HTML file).
   `view-transition-name` must be unique per document. No HTML edits needed.
3. Do not touch `index.html`, `o-mnie.html`, `base.css` or `tokens.css`.

## Boundaries

- Do NOT add JavaScript (`pageswap`/`pagereveal` listeners, `startViewTransition`, storage flags).
- Do NOT change the existing `.stack > *` entrance rules or their delays.
- Do NOT add view-transition-names to anything other than `.page__nav` and `.profile`.
- Do NOT add dependencies or a build step.
- If `components.css` no longer ends with the reduced-motion entrance rule (drift), STOP
  and report instead of improvising.

## Verification

- **Mechanical**: no build. Serve with `python3 -m http.server 8000` from the project root
  and open `http://localhost:8000` in Chrome (or Safari 18.2+). DevTools console must show
  no CSS errors; Elements → Styles must show the new rules parsed (not struck through).
- **Feel check** (open Home, click "O mnie" in the sidebar, then click "Home"; repeat via
  the footer links and the "Poznaj moje doświadczenie" link):
  - The sidebar and profile header do not flash or re-animate; only the content area changes.
  - There is a quick crossfade, no blank-white frame between pages, and the content does
    NOT also slide up 8px on arrival (the entrance is suppressed during the transition).
  - Opening either page directly (typing the URL / refresh) still plays the normal entrance.
  - In DevTools → Animations panel set playback to 10% and click through: confirm the root
    fade lasts ~150ms at 100% speed and the shell elements are not moving.
  - Rendering panel → "Emulate prefers-reduced-motion: reduce": the crossfade remains
    (opacity only) and no movement occurs anywhere.
  - Back/forward buttons also crossfade cleanly.
  - Open `index.html#kontakt` from `o-mnie.html` ("Napisz do mnie"): page changes, then
    lands on the contact section with no jump back to top.
  - Browser without support (e.g. Firefox): navigation behaves exactly as before, with the
    normal entrance animation. This is the expected fallback.
- **If the feel check fails**: if the arriving content visibly flashes or double-animates in
  a supporting browser, `:active-view-transition` is not matching during first render;
  report this rather than adding JS. If the sidebar shows a visible seam, report it with a
  screenshot; do not widen the scope.
- **Done when**: both directions crossfade in ~150ms, the shell stays put, no double
  entrance, direct loads and unsupported browsers behave as before.
