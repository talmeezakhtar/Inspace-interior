# Inspace: 3D walkthrough demo site (plan v2)

## Context
inspace.co.in is "Inspace Plywood & Hardware, Haldwani, Uttarakhand": a WordPress/Elementor template with a slider, six category tiles, a one-line About page and a 404 in the console. It sells **Plywood, Veneers, Laminates, Kitchens, Windows, Wooden Flooring, Decoratives, Hardware** (Pull handles, Knobs, Cabinet handles, Digital locks & safes, Tattva Designer Series). Contact: info@inspace.co.in, 89582 00063, WhatsApp +91 96506 22273.

Goal: a pitch demo 10–15× better than the current site. It's a cinematic scroll walk through a modern Indian home where every surface is an Inspace product in use, and visitors can swap materials live. Decided: **modern home**, **Blender-baked lighting + live Three.js**, **live material configurator**, **Inspace name with a new premium identity**.

v2 adds: **works on every screen ratio**, **a proper loading sequence**, and motion ideas taken from the reference sites below.

---

## What we take from the references

| Reference | What it does well | What we use |
|---|---|---|
| **g.a.d. Ambre Fumé** (your tab) | Spot-lit walnut box on near-black. Scroll scrubs a rendered sequence. The timeline is split into segments with "holds", with **separate scroll lengths for desktop and mobile**. Separate desktop and mobile frame sets. Poster still shows before frames load. Bottom-left chapter counter ("00 The walnut box / Oiled by hand"). "Skip the story" link. Cormorant Garamond italic + Manrope. | Segment/hold timeline with per-device lengths. Chapter counter. "Skip the tour". Poster-first loading. Warm spot-lit dusk mood. Serif italic display + clean grotesk. |
| **Maximale studio** (Siteinspire, interior) | Giant wordmark bleeding off the bottom edge over a full-bleed photo. Manifesto paragraph with inline links. Projects shown with tiny meta labels (`name` · `location` · `type`) pinned left/right of a centred image. | Giant "INSPACE" wordmark on the hero exit and footer. Meta-label system for products: `product` · `finish` · `room`. |
| **Grapa Studio** (Siteinspire, interior) | Full-screen photo slides with nav overlaid in the middle, project name bottom-left, `2 / 3` counter bottom-right, horizontal slide motion. | Category rail as full-bleed horizontal slides with `n / 8` counter. Nav overlaid on imagery, no heavy header bar. |
| Scroll-house builds (Three.js forum, Contra) | A floor plan rises into a 3D house. CatmullRom camera spline + GSAP + Lenis. | **New opening beat**: the house assembles out of its floor plan. Same spline rig. |

Sources: [Ambre Fumé](https://smirnov-artur.github.io/cases/gad-ambre/), [maximale](https://www.maximalestudio.com/), [Grapa Studio](https://studiograpa.com/), [scroll-driven real-estate walkthrough](https://contra.com/p/3XOPbkkk-real-estate-listing-site-with-a-scroll-driven-3-d-walkthrough), [The Alder House](https://contra.com/p/s3e2rPor-the-alder-house-a-floor-plan-you-can-walk-into), [3D house portfolio (three.js forum)](https://discourse.threejs.org/t/davesocozy-my-art-portfolio-and-print-shop-as-a-3d-house-you-walk-through/95566.md), [awwwards-3d template](https://github.com/tsogjavklann/awwwards-3d), [Webflow loading-animation guide](https://webflow.com/blog/loading-animation).

---

## Stack
- `/Users/nasir/Desktop/Projects/inspace-demo`: Vite + React 19 + TypeScript. Same toolchain as `space-portfolio` (three 0.187, R3F 9, drei 10, @react-three/postprocessing, zustand, @gltf-transform/cli).
- Motion: **GSAP 3 + ScrollTrigger + SplitText** (free since 3.13), **Lenis** smooth scroll on desktop, native scroll on touch.
- Blender 5.3 headless builds the house, bakes lightmaps, renders posters and fallback stills.
- Assets: Poly Haven CC0 textures, furniture and dusk HDRI, credited in the footer.

## The 3D house (one GLB, target ≤8 MB with Draco + KTX2)
| Zone | Products in use | Swappable |
|---|---|---|
| Exterior (dusk) | Slim-frame windows, veneer main door, **digital lock**, **Tattva pull handle** | Door veneer |
| Living | **Wooden flooring**, **veneer** feature wall, **decorative** fluted panels, TV unit in ply + laminate | Floor, feature wall |
| Kitchen | **Modular kitchen**, **laminate** shutters, **cabinet handles + knobs** | Shutters, handle finish |
| Bedroom | Full-height **wardrobe**, doors open to a **digital safe** | Wardrobe shutters |
| Cutaway | Wardrobe panel explodes into **plywood** layers | none |

Lighting: Cycles bakes **light only** to a UV2 lightmap. In Three it is applied as `lightMap`, so swapping a laminate keeps the baked shadows. On top: HDRI reflections, contact shadows, N8AO, soft bloom on lamps and windows, AgX tone mapping, light grain. Hardware pieces are separate small GLBs.

---

## Loading sequence (new)
Three stages, so the screen is never blank:

1. **0 ms, inline poster.** Inline CSS in `index.html` shows a pre-rendered dusk exterior still (blurred LQIP → sharp WebP, desktop and portrait crops via `<picture>`) with the wordmark. It appears before any JS runs.
2. **Loader, "veneer stack".** Seven thin horizontal ply layers fill bottom to top, driven by real progress (`useProgress`: GLB, KTX2, HDRI, fonts). An italic serif counter runs `00 → 100` bottom-left, Ambre-style. Each label changes as its asset finishes: "Cutting veneers…", "Pressing plywood…", "Fitting hardware…". It shows for at least 1.2 s and speeds up to 100 once everything has loaded.
3. **Reveal.** The layers slide apart horizontally like a sheet being split, uncovering the live canvas. The camera eases in from 15% further out, the poster cross-fades out, and the hero copy rises line by line (SplitText mask, 0.9 s expo-out, 60 ms stagger).

Later loading: section images fade from blur placeholders, below-hero canvases mount only near the viewport (IntersectionObserver), and the hardware GLBs preload while the browser is idle.

---

## Responsive for every screen ratio (new)
We design by **aspect ratio**, not only width, because the 3D framing depends on it.

| Class | Aspect (w/h) | Examples | Layout |
|---|---|---|---|
| Tall | < 0.6 | phones 9:19.5 | Subject centred upper 60%. Copy in a bottom sheet over a gradient. Dock as bottom sheet. |
| Portrait | 0.6–0.9 | iPad portrait, foldables | Same as tall, larger type, 2-col catalogue |
| Standard | 0.9–1.9 | laptops, iPad landscape, 16:9/16:10 | Ambre layout: copy column right, chapter counter bottom-left |
| Wide | 1.9–2.5 | 21:9 ultrawide, landscape phones | Copy left, subject right third. Narrower FOV to avoid fisheye. |
| Ultra | > 2.5 | 32:9 | Content capped to a 21:9 stage, side vignettes |

- **Aspect-aware camera.** Every stop stores a target bounding box, not a fixed camera position. The rig solves distance and FOV so the box fits the safe area left after the copy panel. Portrait pulls back and raises the camera; wide tightens FOV. Recomputed on resize and orientation change.
- **Separate scroll lengths per class** (Ambre's trick). Phones get shorter holds so the tour isn't tiring.
- CSS: `100dvh/svh` (no iOS address-bar jump), `env(safe-area-inset-*)`, fluid type with `clamp()`, container queries for cards, `hover: hover` checks so touch never gets hover-only UI.
- Touch: native scroll (Lenis only on fine pointers), larger hotspot hit areas (44 px), swipe for the category rail.
- Quality tiers by device (drei `PerformanceMonitor` + GPU tier): High = 2K textures, AO, bloom, DPR 2. Mid = 1K, bloom only, DPR 1.5. Low = no post, DPR 1. No WebGL = the rendered stills per stop as a scroll slideshow.
- **Test matrix:** 360×780, 390×844, 430×932, 844×390 (landscape phone), 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, 2560×1080, 3440×1440.

---

## Scroll journey (hero, pinned canvas)
Camera on a CatmullRom spline with a separate look-at spline, scrubbed by ScrollTrigger. A segment table (like Ambre's `SEG`) defines scroll length per stop for desktop and mobile plus hold durations. The chapter counter bottom-left reads e.g. `02 The living room / Oak flooring · Walnut veneer`. "Skip the tour" sits bottom-centre and a room rail sits on the right.

| # | Camera | Copy & UI | Animation |
|---|---|---|---|
| 0 | Top-down floor plan (line drawing on bone paper) | Giant "INSPACE" wordmark bleeding off the bottom (Maximale) + "Spaces made from better materials." | Walls extrude out of the plan, roof drops in, light shifts to dusk, camera tilts to a 3/4 exterior |
| 1 | Dolly to front door, close on lock + Tattva handle | "Hardware that welcomes you home" | Keypad glows, door swings open |
| 2 | Through the door, slow pan of the living room | Flooring / veneer / decoratives hotspots, swatch dock in | Light sweep across floor grain |
| 3 | Kitchen island, low angle, focus pull to handles | Laminates + cabinet hardware | Drawer slides out |
| 4 | Bedroom, face wardrobe | Wardrobe swatches | Shutters open, safe revealed |
| 5 | Push into a shutter | "What's inside matters" ply callouts | Panel explodes into layers, labels draw in |
| 6 | Pull out to dollhouse section | "Visit the Haldwani showroom" | Roof fades, rooms label themselves |

Interaction: pulsing hotspots open a side sheet (bottom sheet on tall screens) with product, finishes and "Enquire on WhatsApp". The swatch dock does a 600 ms texture cross-fade. Mouse parallax is ±3° on fine pointers; gyro parallax on phones after a tap to allow it.

## Below the hero
1. **Material library**: 3D sample boards hanging on a showroom wall. Hover lifts and tilts a board. Click opens the material in a mini room vignette. Tall screens get a swipeable row.
2. **Hardware wall**: handles, knobs and locks on dark felt. Click opens a rotatable viewer.
3. **Category rail**, Grapa-style: full-bleed horizontal slides of each category in use (Blender stills from the same scene), name bottom-left and `n / 8` bottom-right, drag or scroll-driven.
4. **Why Inspace**: 3–4 numbers that count up on reveal (placeholders flagged).
5. **Brands marquee** and **testimonials** (placeholders flagged).
6. **Visit us**: map, hours, phone, WhatsApp, front-end-only enquiry form.
7. **Footer**: giant wordmark (Maximale), CC0 credits.

## Visual identity
- Type: **Cormorant Garamond** italic for display and numerals, **Manrope** for UI and body (the Ambre pairing, which suits wood and brass).
- Palette: ink #141210, walnut #3B2A20, brass #B8894B, bone #EFEAE2. The hero runs dark and spot-lit; the catalogue sections switch to bone for contrast.
- Meta labels: small caps, tracked, `product · finish · room`.

## Motion system
- One easing family: `expo.out` for reveals, `power2.inOut` for camera. No bounce.
- Text: SplitText line masks. Images: clip-path wipe + 1.1→1 scale. Numbers count up. Buttons are magnetic on fine pointers. The cursor follower reads "Drag", "Open" or "Swap" over interactive items.
- Page-section transitions: background colour tween between dark hero and bone sections, scrubbed on scroll.
- `prefers-reduced-motion`: the camera cuts between stops with cross-fades, no parallax, the loader shows the counter only.

## Build phases
1. Scaffold, Lenis + GSAP + R3F, aspect-aware camera rig with a grey-box house, segment timeline, overlay copy, chapter counter. Check across the full test matrix early.
2. Blender script: house, UV2, lightmap bake, GLB export + compress, posters and per-stop stills.
3. Real GLB, material store, hotspots, swatch dock.
4. Loader sequence + floor-plan opening, door/drawer/wardrobe/cutaway animations, hardware GLBs.
5. Below-hero sections.
6. Polish: post, cursor, quality tiers, reduced motion, perf.

Key files: `scripts/build_house.py`, `scripts/compress.mjs`, `src/scene/CameraRig.tsx` (splines, segments, aspect solver), `src/scene/House.tsx`, `src/scene/materials.ts`, `src/ui/Loader.tsx`, `src/ui/Overlay.tsx`, `src/ui/SwatchDock.tsx`, `src/lib/viewport.ts` (aspect classes), `src/data/products.ts`, `src/sections/*`.

## Verification
- Run every stop at each size in the test matrix (built-in browser `resize_window`). Screenshot each and confirm the subject and copy never overlap and nothing scrolls horizontally.
- Throttle the network to Fast 3G and confirm the poster shows at once, the counter tracks real progress and the reveal plays.
- Swap every swatch and confirm baked shadows stay.
- Check FPS per tier, the reduced-motion run, the no-WebGL fallback, a clean console, a passing `npm run build`, GLB ≤ 8 MB, and Lighthouse on the built site.

## Notes
- Stats, brands and testimonials beyond the current site are placeholders marked for the client.
- No commits or deploys until you ask.

---

# Phase 7: Inspace shop (listing, product pages, quote cart)

Decided with you: serve **homeowners first, with a fast path for trade buyers**; the cart is a **quote list** sent to the store on WhatsApp or as a quote request (prices only where their site lists one). References: **Tessara** (structure, product page, giant colour word, sticky order bar, bag), **bakery** (`lib/cart.ts` store pattern, staged checkout), **Bunakar / Vibe & Pixel / Tessara** (a signature footer adapted to each brand).

## Pages (react-router, the 3D tour stays on Home only)
| Route | What |
|---|---|
| `/` | Tour → range rail → "Shop by range" → featured pieces → material library → stats → how the quote list works → visit → footer |
| `/shop`, `/shop/:range` | Listing: breadcrumbs, title + count, range chips, sort (Featured / A–Z / Price where known), search. Cards show finish dots; hovering a dot previews that finish on the card. "Add to list" from the card. |
| `/p/:slug` | Product page (below) |
| `/quote` | Quote list page: lines with finish, quantity + unit (sheet / piece / sq ft), known prices, then name, phone, site location, timeline → **Send on WhatsApp** or **Email the list** |

Header (all pages): announcement bar with showroom hours, Menu (drawer of ranges), wordmark, Search, **Quote list (count)** opening a right-hand drawer. Lazy-loaded so non-home pages don't download the 3D house.

## One catalogue
Merge everything into `src/data/shop.ts`: 44 hardware pieces from their site, windows (their 4 types and photos), veneers, laminates, flooring, decoratives, plywood (thickness variants), kitchens (consultation item). Each item: slug, range, name, photos or 3D model, unit, known price, variants (finishes or thicknesses), specs, and where it appears in the tour.

## Product page
Stage on the left (on top on phones) with the **finish name in huge serif behind the product** (Tessara), crossfading on change. Right: range, name, price or "Price on request", finish swatches, quantity with unit, specs, delivery/visit note, **Add to list** + **Ask on WhatsApp**. Sticky bottom bar on phones. "See it in the home" when the product is in the tour. Related pieces row.

## A different finish transition per product type
| Type | Transition when you pick a finish |
|---|---|
| Veneers | A new leaf is **laid over** the board along the grain (clip-path wipe), then the board tilts to catch the light |
| Laminates | The new sheet **presses down** onto the board with a soft squash and settle |
| Flooring | Planks **flip over one by one** in a staggered wave |
| Fluted panels | Flutes **rotate like louvres**, left to right, revealing the new colour |
| Plywood | Thickness change **re-stacks the plies** (layers fly in and compress) |
| Tattva pulls / cabinet handles | A **specular sheen sweeps** along the metal as it recolours, with a gentle hanger-style swing |
| Knobs | The knob **spins a full turn** while the finish changes |
| Smart locks / safes | The **keypad wakes**: digits light up in sequence, fingerprint ring pulses |
| Windows | Frame recolours as a **reflection slides** across the glass |
| Photo-only hardware | Photo crossfade with the sheen sweep and giant-word swap |

All respect reduced-motion (instant swap + crossfade).

## Signature footer
Adapted from your doodle-crew footer pattern: the **INSPACE wordmark stamped in ink**, with a small crew of hand-drawn **hardware characters** living on the letters (a Voltec knob, a Tattva Bamboo pull, a smart lock, a plywood offcut). Eyes follow the pointer; click one to make it hop and say a line ("Hold me, I'm brass."). Link columns above it; plain footer on reduced motion and slow devices.

## How it's built
- Skills: **impeccable** (incumbent world kept: ink / bone / brass, Cormorant + Manrope; critique + polish passes), **design-taste-frontend** (finish gate in a real browser), **ponytail** (smallest code that does the job: reuse `cart.ts` pattern, no new state library, no UI kit).
- New dependency: `react-router-dom` only.
- Verify at 375, 768, 1440 and 2560 widths; check that the quote list survives reload and the WhatsApp message reads cleanly.

## Not doing (no data for it)
Payments, stock levels, delivery fees, reviews, brand partnerships beyond Tattva and Voltec.

## Component map: what comes from your other projects

I went through all 11 projects (bakery, book-press, brush-the-cat, crumb-club, hoops-site, jasmine-portfolio, space-portfolio, Bunakar, CacheAndCarry / Vibe & Pixel, Unslog, talmeezakhtar.github.io) plus Tessara. **Port** = bring the component over and re-theme it (ink / bone / brass, Cormorant + Manrope, plain CSS). **Idea** = rebuild small here, because the original is tied to Tailwind, Next or another app's data.

### Must have (the shop doesn't work without these)
| From | Component | Becomes on Inspace | How |
|---|---|---|---|
| hoops-site | `sneaker-product-hero` (GSAP + React, no Tailwind) | **Product page hero** for hardware: the piece tilts out and the new finish rises in, the backdrop washes to the finish tint, the finish name slides by huge behind it (Tessara's giant word), light sweep on change, pointer tilt + glossy reflection, hold-to-zoom loupe, photo gallery, "Add" spins → "Added" + toast | Port. Sizes become **quantity + unit**, colourways become **finishes**, the rating row is dropped (no reviews on hand) |
| bakery | `lib/cart.ts` (localStorage + `useSyncExternalStore`) | **Quote list store** (product, finish, qty, unit) | Port, about 50 lines |
| bakery | `add-button`, `whatsapp-form` | "Add to list" buttons; quote form → pre-filled WhatsApp | Port |
| hoops-site | `Stepper`, `CartView` | Quantity control; **quote list drawer + `/quote` page** | Idea (CartView is Tailwind + next/image) |
| Tessara | header, listing, sticky order bar, bag empty state | Header with Quote list count, `/shop` listing, sticky "Ask on WhatsApp · finish / Add" bar on phones | Rebuilt here, same structure |
| CacheAndCarry | `doodle-crew-footer` (self-contained) | **Signature footer**: INSPACE stamped in ink, a crew of hardware doodles (Voltec knob, Tattva Bamboo pull, smart lock, plywood offcut) on the letters; eyes follow the pointer, click to hop + speak | Port and redraw the crew |

### Should have (makes it feel like your sites, and better)
| From | Component | Becomes on Inspace | How |
|---|---|---|---|
| Bunakar | `FabricViewer3D` "Feel this fabric" (pointer = low raking lamp, "Lift corner") | **"Feel this finish"** on veneer, laminate and flooring pages: the pointer is a lamp raking across the real Poly Haven grain; **Lift corner** curls the sheet to show the plywood core underneath | Idea, rebuilt on our textures |
| Bunakar | `FabricChip` (lit swatch rendered once, cached) | **Lit finish chips** on listing cards and swatches instead of flat colour dots | Idea, small offscreen renderer |
| Bunakar | `FibreFacts` (five-dot meters) | **Finish facts**: water, scratch and heat resistance as dot meters on material pages, labelled "general guide" | Port (26 lines); values are generic category guidance, not product claims |
| jasmine-portfolio | `PaperFlip` (hinged strips) | The **laminate** finish change: the sheet turns over like paper | Port (swap framer-motion for GSAP) |
| hoops-site | `CounterRoll` (odometer digits) | Stats strip and the quote list count | Port (54 lines) |
| CacheAndCarry | `faq-drawer` (card index, no JS, FAQPage schema) | **FAQ**: delivery in Haldwani, BWP vs MR ply, how the quote list works, showroom hours | Port; answers only from what Inspace confirms (placeholders flagged) |
| CacheAndCarry | `how-it-works` (pinned step cards, dashed path) | **How the quote list works**: pick finishes → add quantities → send on WhatsApp → visit / delivery | Idea (motion + Tailwind) |
| CacheAndCarry | `announcement-bar`, `floating-whatsapp` | Showroom-hours bar; WhatsApp button on phones that hides over the sticky order bar | Port |
| Unslog | `ui/toast`, `ui/modal` | "Added to your list" toast; **quick view** from the listing | Idea (radix + Tailwind in the original) |
| space-portfolio | `ErrorBoundary` + `Classic` plain prerender | 3D failures fall back to stills; a **plain HTML catalogue** prerendered for search engines and slow phones | Port |

### Could have (delight, if time allows)
| From | Component | Becomes on Inspace |
|---|---|---|
| CacheAndCarry `price-builder` | **Sheet estimator** for trade buyers: wardrobe or kitchen size → how many plywood and laminate sheets, added to the list in one tap (choices kept in the link) |
| hoops-site / CacheAndCarry `admit-one-ticket` | After sending a list: a printed **showroom visit pass** with the list summary and hours, to screenshot or show at the counter |
| jasmine `card-deck-carousel` | **Inspiration deck** of their room photos (kitchen, living, bedroom, windows): throw a card to see the next |
| crumb-club `Crate` | **Sample crate**: flip through laminate and veneer chips like records; drag one onto the board to preview |
| space-portfolio `PhotoMode` | **Save this look**: download an image of the room with your chosen finishes, to share with family |

### Not bringing over
bakery `rotating-flavor-slider`, `order-status`, staff pages; hoops-site game, mascot and `wild-hunt-footer`; Bunakar studio/rug tools, `team-lanyard-rail`, auth; Unslog dashboards and split-flap loader; book-press reader; crumb-club audio. They don't serve a materials showroom, or Inspace already has an equivalent (ply loader, room tour).

### Build order
1. Router + header + quote list store, drawer and `/quote` (cart works end to end).
2. Unified catalogue + `/shop` listing with lit chips, filters, search, quick view.
3. Product page: ported sneaker hero for hardware; "Feel this finish" stage for materials; the per-type transitions (PaperFlip for laminates, louvres for fluted, plank wave for flooring, ply re-stack, knob spin, keypad wake, window reflection).
4. Home: how-it-works, FAQ drawer, counter roll, inspiration deck; footer port.
5. Could-haves, then impeccable critique + polish, taste finish gate, ponytail review; check at 375 / 768 / 1440 / 2560 widths.
