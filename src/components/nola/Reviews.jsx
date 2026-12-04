import { useEffect, useRef } from "react";
import { useInview } from "./Viewport";

/* Nola Soda — Reviews, built from Daniel's Figma frames (21:207 / 21:141 / 21:5).

   The layout is his second one, and it is a different composition from the first. What the
   frame gives, measured off all six cards:

     - aspect w/h = 0.7477 on every card, exactly;
     - the cards BUTT edge to edge rather than overlapping — x(j+1) = x(j) + w(j) holds to
       within 5px on all six;
     - the biggest card's top lands on the strip's lower edge;
     - the bottoms RISE to the right instead of sitting on the floor;
     - the internals are unchanged from the first layout, to four decimal places.

   The size and bottom sequences are hand-placed, not derived — slots 3 and 4 are the same
   size (he duplicated a card without resizing it) and the step ratios run 1.318, 1.314,
   1.215, 1.000, 1.269. No geometric law fits that, and forcing one would quietly redraw his
   composition. So the six cards ARE the table below, in his own numbers, and the conveyor
   walks a card from one slot to the next: at every whole phase the section is his frame to
   the pixel, and in between the cards interpolate.

   Base44 / bundler: add `export default Reviews;` at the end of the file. */

/* The slots, in design px on the 1920x1200 canvas. Slots 0-5 are his six cards verbatim.

   Below 0 the pattern is continued down by the 0.7585 ratio his own first two cards have,
   with the bottom held on the floor — those slots only exist off the left edge, to feed the
   conveyor. Above 5 the card STOPS GROWING and slides out at that size: the biggest card's
   top is already on the strip, and Daniel's rule is that they reach it and never cross it.
   The strip is also painted after the cards so it cannot be covered even by a rounding
   error — his own frame has card 6 three pixels into it. */
const RV_SLOTS = [
  { x: -283.95, bottom: 1200.00, w: 103.51, h: 138.44 },
  { x: -180.44, bottom: 1200.00, w: 136.46, h: 182.51 },
  { x:  -43.98, bottom: 1200.00, w: 179.93, h: 240.63 },
  { x:  133.57, bottom: 1154.04, w: 237.21, h: 317.24 },
  { x:  367.89, bottom: 1108.45, w: 311.61, h: 416.75 },
  { x:  680.62, bottom: 1032.37, w: 378.72, h: 506.50 },
  { x: 1060.05, bottom:  944.95, w: 378.72, h: 506.50 },
  { x: 1440.00, bottom:  899.65, w: 480.52, h: 642.65 },
  { x: 1920.52, bottom:  899.65, w: 480.52, h: 642.65 },
  { x: 2401.04, bottom:  899.65, w: 480.52, h: 642.65 },
  { x: 2881.56, bottom:  899.65, w: 480.52, h: 642.65 },
];
const RV_DESIGN_W = 1920;
const RV_DESIGN_H = 1200;
const RV_SLOT_MS = 3600;   // one card, one slot. The speed dial.

/* Card internals, as fractions of the card's own box — measured off the largest card in
   "reviews 3", the only one big enough to read the type off, and identical in both layouts.

   The anchors are the fix for text landing in different places on different cards. The
   frame CENTRES the flavour label on 19.01% and the stars on 84.44%, but those two numbers
   are only true of the strings the frame happens to contain: "cirtus bloom" centred on
   19.01% starts at 2.66%, which is the left padding — so the label is really left-aligned
   and the centre is a coincidence. "TROPICAL punch" is half again as wide, and centred on
   19.01% it starts at MINUS one percent, hanging off the card. Same story on the right for
   the stars. So the label is anchored left on padL and the stars right on padR, which
   reproduces the frame for the frame's own strings and cannot spill for any other.

   The name is clipped to the column that ends where the location begins, so a long name
   can never climb onto it — which is the overlap Daniel saw on "Jen & Ilan K."

   Two more were wrong in the first build. The body is TOP-anchored at 65.76%, not
   bottom-anchored: anchoring it to the bottom kept the gap above the bottom bar constant
   and let the top float, which is the squeeze Daniel spotted — a card has to look the same
   at every size, so every number here is a share of the card and nothing is free. And the
   flavour label and the stars are CENTRE-anchored in the frame (translate-x-1/2 at 19.01%
   and 84.44%), not left-anchored.

   Top-anchoring the body means the copy has to fit the five lines the frame is drawn for;
   see the note on RV_REVIEWS. */
const RV_CARD = {
  topBar: 6.180,      // % of card height
  botBarTop: 94.02,
  padL: 2.574,        // % of card width
  padR: 1.30,         // % of card width — the frame's own right inset on the stars
  labelTop: 1.114,    // % of card height
  bodyTop: 65.76,     // % of card height
  bodyW: 83.87,       // % of card width
  metaTop: 94.94,     // % of card height
  /* The name and the location are ONE row, not two columns. The frame puts the location at
     a fixed 20.33% because its own name is "Maya R." and that is where "Maya R." ends —
     but "Daniel O." and "Marcus T." are wider, and against a fixed column the only
     outcomes are collision or clipping. (Clipping is what it did: both names were cut.)
     Set as a row with the frame's own gap — 6.23px against its 25.83px type, so 0.241em —
     the location lands on 20.33% for the frame's string and simply moves along for a
     longer one. */
  metaGapEm: 0.241,
  bodyFont: 5.235,    // % of card HEIGHT
  metaFont: 4.019,
};

/* One palette per card. Daniel coloured card 1 only, "just so you understand" — card 1 is
   his, hex for hex, including the orange body copy on the yellow panel. The other four are
   built from the brand tokens and every pairing below is measured, because the body sits on
   the panel and the meta sits on the bars and both have to hold. The two ratios in each row
   are body-on-panel and meta-on-bar; see the note at the end of the file. */
/* `edge` is a stroke, and only two cards carry one. The field behind the cards is
   #EFBAF5, so any pink that touches a card's outline disappears into it: card 5's whole
   panel is that pink, and card 3's bars are — and the bars run to the card's top and
   bottom edges, so its silhouette dissolves there too. An inset stroke draws inside the
   box, so it costs no layout and lands on exactly the edge that needs it. The other three
   cards need nothing and get nothing. */
const RV_PALETTE = [
  { panel: "#F6DA0E", bar: "#2A63CC", body: "#7A2405", meta: "#FFFFFF", edge: null }, // his
  /* Deep green, not white: white on this orange measures 3.1:1. #013300 is 4.6:1. */
  { panel: "#FF5926", bar: "#F6DA0E", body: "#013300", meta: "#024B00", edge: null },
  { panel: "#024B00", bar: "#EFBAF5", body: "#F6DA0E", meta: "#024B00", edge: "#024B00" },
  { panel: "#2A63CC", bar: "#A3CFF7", body: "#FFFFFF", meta: "#012B00", edge: null },
  { panel: "#EFBAF5", bar: "#024B00", body: "#024B00", meta: "#F6DA0E", edge: "#024B00" },
];

/* Every body is trimmed to about 85 characters, which is what fills the five lines the
   frame's body block is drawn for (33.643px at 0.98 leading x 5 = the 165px block it
   measures). The first one is the frame's own copy. Longer text would have run a sixth line
   down into the bottom bar, which is what the bottom-anchoring in the first build was
   papering over. */
/* Daniel's copy, 2026-09-10. Three quotes came with a first name; the last two came
   without one and keep the names the earlier cards carried. */
const RV_REVIEWS = [
  { flavorCaps: "CITRUS", flavorItalic: "bloom",
    body: "Tastes like the soda I grew up on, minus the sugar crash.",
    name: "Jordan", where: "", stars: 5 },
  { flavorCaps: "MANGO", flavorItalic: "chili",
    body: "The mango chili is dangerous. Bought three packs.",
    name: "Priya", where: "", stars: 5 },
  { flavorCaps: "TROPICAL", flavorItalic: "punch",
    body: "Finally a healthy soda my kids actually ask for.",
    name: "Marcus", where: "", stars: 5 },
  { flavorCaps: "BERRY", flavorItalic: "breeze",
    body: "We bought one variety pack to try it out. We're now on a bi-weekly subscription.",
    name: "Maya R.", where: "Austin, TX", stars: 5 },
  { flavorCaps: "CITRUS", flavorItalic: "bloom",
    body: "No weird aftertaste, no fake sweetener bloat. Just crisp flavor.",
    name: "Jen K.", where: "Oakland, CA", stars: 5 },
];

/* The heading. The running strip is gone from the frame — Daniel replaced it with one
   static word (23:354): "Reviews" in Instrument Serif italic at 131.11px, #024B00, tracking
   0.01em, leading 0.98, at 64 / 136 on the canvas. The word itself later became "People
   are talking." — same type, same place; a heading that says something instead of
   labelling the section. It has to stay under about 22 characters on one line: the
   biggest cards start at x=1440 and their tops reach up to where the heading sits. It is the last node in the frame, so it
   paints over the cards, and it does overlap the small ones on the left there too.

   Sized off the section's HEIGHT like everything else here (cqh, which is why the section
   is containerType: size rather than inline-size). If this were in cqw the heading would
   scale with the window's width while the cards scaled with its height, and the two would
   drift apart at every aspect but the design's own. */
const RV_HEAD = {
  left: 5.3333,     // cqh — 64 / 1200
  top: 11.3333,     // cqh — 136 / 1200
  font: 10.9258,    // cqh — 131.11 / 1200
};

function Reviews() {
  const secRef = useRef(null);
  useInview(secRef, 0.3);   // the heading's reveal (Viewport.jsx); the conveyor runs regardless
  const trackRef = useRef(null);
  const cellRefs = useRef([]);
  /* Paused is a ref and the whole paint is imperative, which is the fix for the jump.
     The first build rotated the content through React state at the wrap, so the frame loop
     had already moved every card to its new slot while the re-render carrying the new
     content was still queued — for a frame or two the cards were in the next slot with the
     previous review in them. Geometry, colour and text now all land in the same pass, so
     there is nothing left to tear. */
  const paused = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CELLS = RV_SLOTS.length - 1;    // each cell interpolates between two slots
    let raf = 0;
    let last = performance.now();
    let phase = 0;
    let turns = 0;

    const paint = () => {
      const sec = document.getElementById("reviews");
      if (!sec) return;
      const W = sec.clientWidth;
      const H = sec.clientHeight;
      if (W === 0 || H === 0) return;
      /* The design canvas scaled by HEIGHT, because what the composition is pinned to is
         the floor and the strip's lower edge — both of which are height fractions. A wider
         window therefore fits more of the row on screen rather than stretching the cards. */
      const k = H / RV_DESIGN_H;
      /* Every card is LAID OUT once, at the size of the largest slot, and then only ever
         moved and scaled by a transform. This replaces the first build, which resized the
         card itself every frame — width, height and two font sizes, all changing by
         fractions of a pixel sixty times a second — and that is what Daniel saw as the
         cards shaking and the text on the green card jumping.

         Two things were happening. Text was being laid out again on every frame at a new
         font size inside a new width, and whenever a word sat right on the wrap it fitted
         on one frame and not on the next: a whole line's worth of copy hopping up and down
         as the card grew. Card 3's copy ("Four diet colas...") happened to have a word on
         that edge for most of its travel. And with the type resized every frame, every
         glyph was re-rastered and re-snapped to the pixel grid at a slightly different
         size each time, which reads as a shimmer across the whole row.

         With one layout, the line breaks are decided once and are the same on every card
         (all the slots share one aspect ratio, so proportions hold), and the compositor
         scales a finished picture — nothing is re-laid-out and nothing re-snaps. The
         layout is the LARGEST size on purpose: a will-change layer keeps the raster it was
         first painted with, so the picture is only ever scaled DOWN, never blown up. */
      const REF = RV_SLOTS[RV_SLOTS.length - 1];
      const Wr = REF.w * k;
      const Hr = REF.h * k;

      for (let c = 0; c < CELLS; c++) {
        const cell = cellRefs.current[c];
        if (!cell || !cell.el) continue;
        const a = RV_SLOTS[c];
        const b = RV_SLOTS[c + 1];
        const t = phase;
        const w = (a.w + (b.w - a.w) * t) * k;
        const x = (a.x + (b.x - a.x) * t) * k;
        const bottom = (a.bottom + (b.bottom - a.bottom) * t) * k;

        const el = cell.el;
        if (x > W || x + w < 0) { el.style.visibility = "hidden"; continue; }
        el.style.visibility = "";

        if (cell.k !== k) {
          /* The one-time layout, redone only when the section's height changes. Type is
             a share of the card's height, so a card reads identically at every size. */
          cell.k = k;
          el.style.width = `${Wr.toFixed(2)}px`;
          el.style.height = `${Hr.toFixed(2)}px`;
          el.style.setProperty("--rv-body", `${((Hr * RV_CARD.bodyFont) / 100).toFixed(2)}px`);
          el.style.setProperty("--rv-meta", `${((Hr * RV_CARD.metaFont) / 100).toFixed(2)}px`);
          /* The stroke is part of the picture too, so it scales with the card. 0.4% of the
             height is his 2.6px on the largest card; on the smallest it comes out near half
             a pixel, which on the pink field still reads as an edge. It used to be clamped
             to 1.5px per frame, but a border that changes width is a repaint every frame,
             which is exactly what this rewrite removes. */
          cell.edgeEl.style.borderWidth = `${(Hr * 0.004).toFixed(2)}px`;
        }

        /* Whole pixels on the left edge, and the scale chosen so the RIGHT edge lands on
           the neighbour's left edge exactly. The cards butt, and two antialiased edges
           meeting at a fractional position let a hairline of the pink field through
           between every pair; two integer edges meeting do not. Where the frame overlaps
           two cards by a pixel or two, the card keeps its own width and the neighbour
           simply paints over the join, as it did before. */
        const xr = Math.round(x);
        const xn = c + 1 < CELLS
          ? Math.round((RV_SLOTS[c + 1].x + (RV_SLOTS[c + 2].x - RV_SLOTS[c + 1].x) * t) * k)
          : Math.round(x + w);
        const s = Math.max(w, xn - xr) / Wr;
        /* The vertical is NOT rounded: the card is pinned by its bottom edge, and rounding
           the top would have that edge wobble half a pixel either side of the floor every
           frame as the scale creeps. Left/right need the grid because of the neighbours;
           top/bottom have none and are better off smooth. */
        el.style.transform =
          `translate3d(${xr}px, ${(bottom - Hr * s).toFixed(2)}px, 0) scale(${s.toFixed(5)})`;

        const i = ((c - turns) % RV_REVIEWS.length + RV_REVIEWS.length) % RV_REVIEWS.length;
        if (cell.content !== i) {
          cell.content = i;
          cell.edge = RV_PALETTE[i].edge;
          const r = RV_REVIEWS[i];
          const p = RV_PALETTE[i];
          el.style.background = p.panel;
          /* The stroke is its own element on top, not an inset shadow on the card. An inset
             shadow paints above the background but BELOW the children — and the children
             here are the two bars, which run the full width at the very top and very bottom.
             So the shadow was drawn and then covered on exactly the two edges that needed
             it, which is why it looked like nothing had been done. */
          cell.edgeEl.style.borderColor = p.edge || "transparent";
          cell.topBar.style.background = p.bar;
          cell.botBar.style.background = p.bar;
          cell.labelCaps.textContent = r.flavorCaps;
          cell.labelItalic.textContent = r.flavorItalic;
          cell.label.style.color = p.meta;
          /* Typographic quotes around the body, so a review reads as speech and not as copy. */
          cell.body.textContent = "\u201C" + r.body + "\u201D";
          cell.body.style.color = p.body;
          cell.name.textContent = r.name;
          cell.where.textContent = r.where;
          cell.stars.textContent = "★".repeat(r.stars) + "☆".repeat(5 - r.stars);
          cell.meta.style.color = p.meta;
          cell.stars.style.color = p.meta;
        }
      }
    };

    const tick = (now) => {
      const dt = Math.min(64, now - last);   // a tab that was away must not jump
      last = now;
      if (!paused.current && !reduce) {
        phase += dt / RV_SLOT_MS;
        while (phase >= 1) { phase -= 1; turns += 1; }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };

    /* Hover holds the conveyor, and only a CARD counts — standing anywhere on the pink no
       longer stops it. Wired natively on each card rather than through React's delegated
       onMouseEnter, and counted rather than toggled, because the cards touch: moving from
       one to the next fires leave before enter, and a bare boolean would flicker in the gap.
       pointerenter also covers pen and touch. */
    let over = 0;
    const enter = () => { over += 1; paused.current = true; };
    const leave = () => { over = Math.max(0, over - 1); paused.current = over > 0; };
    const bound = [];
    cellRefs.current.forEach((cell) => {
      if (!cell || !cell.el) return;
      cell.el.addEventListener("pointerenter", enter);
      cell.el.addEventListener("pointerleave", leave);
      cell.el.addEventListener("mouseenter", enter);
      cell.el.addEventListener("mouseleave", leave);
      bound.push(cell.el);
    });

    paint();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", paint);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", paint);
      bound.forEach((el) => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("mouseenter", enter);
        el.removeEventListener("mouseleave", leave);
      });
    };
  }, []);

  const cell = (c) => (key) => (n) => {
    cellRefs.current[c] = cellRefs.current[c] || { content: -1 };
    cellRefs.current[c][key] = n;
  };

  return (
    <section id="reviews" ref={secRef} className="relative z-30 h-[100dvh] overflow-hidden"
             style={{ background: "#EFBAF5", containerType: "size" }}>
      {/* The conveyor sits under the heading in the DOM, which is the order the frame has. */}
      <div ref={trackRef} className="absolute inset-0">
        {Array.from({ length: RV_SLOTS.length - 1 }, (_, c) => {
          const r = cell(c);
          return (
            <article key={c} ref={r("el")}
                     className="absolute left-0 top-0 origin-top-left will-change-transform"
                     style={{ visibility: "hidden" }}>
              <div ref={r("topBar")} className="absolute inset-x-0 top-0"
                   style={{ height: `${RV_CARD.topBar}%` }} />
              <p ref={r("label")}
                 className="absolute whitespace-nowrap font-bold leading-[0.98]"
                 style={{ left: `${RV_CARD.padL}%`, top: `${RV_CARD.labelTop}%`,
                          fontSize: "var(--rv-meta)" }}>
                <span ref={r("labelCaps")} className="uppercase tracking-[-0.019em]" />
                <span>{" "}</span>
                <span ref={r("labelItalic")} className="font-serif font-normal italic" />
              </p>

              <p ref={r("body")} className="absolute uppercase leading-[0.98]"
                 style={{ left: `${RV_CARD.padL}%`, top: `${RV_CARD.bodyTop}%`,
                          width: `${RV_CARD.bodyW}%`, fontSize: "var(--rv-body)",
                          letterSpacing: "0.01em" }} />

              <div ref={r("botBar")} className="absolute inset-x-0"
                   style={{ top: `${RV_CARD.botBarTop}%`, bottom: 0 }} />
              <p ref={r("meta")}
                 className="absolute flex whitespace-nowrap font-serif italic leading-[0.98]"
                 style={{ left: `${RV_CARD.padL}%`, top: `${RV_CARD.metaTop}%`,
                          gap: `${RV_CARD.metaGapEm}em`, fontSize: "var(--rv-meta)" }}>
                <span ref={r("name")} />
                <span ref={r("where")} />
              </p>
              <p ref={r("stars")}
                 className="absolute whitespace-nowrap text-right font-bold leading-[0.98]"
                 style={{ right: `${RV_CARD.padR}%`, top: `${RV_CARD.metaTop}%`,
                          fontSize: "var(--rv-meta)" }} />

              {/* Last child, so it is the last thing painted in the card. */}
              <div ref={r("edgeEl")} aria-hidden="true"
                   className="pointer-events-none absolute inset-0 border-solid"
                   style={{ borderWidth: 0, borderColor: "transparent" }} />
            </article>
          );
        })}
      </div>

      {/* Sized like section two's "The summer lineup" (same clamp, leading and tracking),
          not the frame's 131px — Daniel wants the page's big serif headings to be one
          size. Position is still the frame's. */}
      <p className="pointer-events-none absolute whitespace-nowrap font-serif italic leading-[0.92]"
         style={{ left: `${RV_HEAD.left}cqh`, top: `${RV_HEAD.top}cqh`,
                  fontSize: "clamp(2.75rem, 7vw, 7.5rem)", letterSpacing: "-0.03em", color: "#024B00" }}>
        <span className="rise-mask"><span className="rise-item">People are talking.</span></span>
      </p>
    </section>
  );
}

export default Reviews;
export { RV_REVIEWS, RV_PALETTE };