# MOTION.md

## Doctrine
Every animation answers a question or shows a relationship. Four kinds, kept apart:
- **Responsive** (follows input, no easing): pan, pinch, profile scrub.
- **Narrative** (tells the route, scroll-linked): the route drawing itself.
- **Orienting** (keeps you oriented between states): the camera move between
  the overview and a stage, and stage to stage.
- **Ambient**: none. Pruned: hover lifts on cards, animated counters on the
  home figures, a pulsing "you are here", parallax on the hero. None explained anything.

## The engine (`src/motion/`)
- `loop.js` – **one** requestAnimationFrame loop. Callbacks register for the
  next frame by key; the registry empties every frame and the loop stops when
  nothing asks. Records frame times for the overlay.
- `scroll.js` – **one** passive scroll listener. It only stores `scrollY` and
  requests a frame. Trackers compute progress from **cached** measurements taken
  on resize and after `document.fonts.ready`; nothing reads layout in a frame.
- `reveal.js` – **one** IntersectionObserver for the ordinary reveals.
- `easing.js` – easing by hand; `progress(v, a, b)`.
- `prefs.js` – reduced-motion, live.
- Dev overlay: add `?dev` to any URL – frame avg/worst, loop subscribers,
  scroll trackers, pending reveals, and the camera interpolation switch.

## Set pieces
**4.1 The route drawing itself** (`/trail`). Scroll progress through the
section maps to a distance along the trail (0–371.4 km); the renderer draws
each stage up to that distance (binary search on cumulative distance), at the
level of detail for the zoom, with a dot at the head. Stage numbers appear as
the line passes them. Scrolling back undraws it. On narrow screens the camera
follows the head at a readable zoom, then pulls back at the end (scroll-linked,
so it moves only because you scrolled). The map is not interactive while drawing
(touches scroll the page) and becomes interactive at the end.
*Reduced motion / no JS:* the full route, drawn, with stage numbers; the text
steps are ordinary content.

**4.2 Camera** (`src/map/camera.js`). 520 ms, ease-out cubic. Zoom is
interpolated **linearly in zoom level**, i.e. logarithmically in scale: each
equal slice of time multiplies the scale by the same factor, so the move feels
like steady travel. Interpolating scale linearly (tick the box off in the dev
overlay) spends most of the time barely changing and then lurches at the end
when going in, and does the reverse going out. Skippable: any pointer, wheel or
key input stops it. Instant under reduced motion. Never delays content: the
page renders immediately; only the map moves.

**4.3 Profile scrub** – no easing, no debounce, no React state: pointer events
write to a tiny pub/sub; the profile line and the map marker are moved by
setting attributes/transforms directly.

**4.4 One map that moves.** The map engine is created once in `MapProvider`,
*above* the router. Pages render a `MapSlot`; the single map element is moved
(appendChild) into the slot. A moved canvas keeps its pixels, so the map never
reloads or flashes; overview → stage and stage → stage animate the camera.
This was decided first because retrofitting it would be a rewrite.

**4.5 Reveals** – one pattern (8 px rise + fade, 400 ms, once). Content is in
the DOM and visible; the hidden state is applied only after JS runs, and never
under reduced motion. With JS disabled every page is readable (prerendered).

**4.6 Vestibular limits** – no large-area parallax; nothing moves across the
viewport unbidden; no flashing. Every camera move is the result of a tap, a
navigation, or an unambiguous scroll position.
