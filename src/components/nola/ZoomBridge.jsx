import { useEffect, useRef } from "react";
import { S3Headline, S3_PIN_VH, S3_SNAP_AT, S3_TRAVEL_VH } from "./Section3";
import { asset } from "./assets";

/* Nola Soda — the bridge from the flavour cards into "Why it's different"

   The camera pushes through the wordmark on the middle card. An aperture opens at that
   exact point and the advertising photo is revealed through it, the way you would step
   out of a window: the flavour cards stay where they are, in frame, and a hole grows in
   them until you are outside. The badges and the headline then arrive on the photo.

   Three things this deliberately does NOT do, each because the first attempt did and it
   was wrong:

   - The can does not grow. Scaling the artwork up read as a product shot swelling, not
     as a camera moving. The reveal is a set of masked apertures over an unmoving photo.
   - There is not one window but eleven, opening at offsets on their own clocks, like gas
     coming out of the drink. They are mask layers rather than a clip-path, because
     clip-path takes a single shape and cannot union circles; several radial-gradient
     mask layers union for free.
   - Nothing starts until the cards are fully in frame and held. App pins the flavours
     section for the length of the reveal, so the window does not slide around while it
     opens.
   - The aperture centre is not the can's centre. It is the wordmark, at 55.8% across
     and 46.5% down the artwork, measured off the white pixels. The camera has to arrive
     on the logo.

   Base44 / bundler: add `export default ZoomBridge;` at the end of the file. */

const WORDMARK = { x: 55.8, y: 46.5 };

/* Aperture phases, on `a` = how much of the pinned hold has been consumed. */
/* The reveal runs from 0.06 to 0.90 of the hold — the pause before it is the beat
   where the cards just sit, and the 0.10 after it is the cushion before the pin
   releases. Each bubble carries its own window inside that; see BUBBLES. */

/* The bubbles. `dx`/`dy` are offsets from the wordmark in fractions of the viewport,
   `size` is the bubble's share of the radius that covers the frame, and `start`/`dur`
   are its own window on the reveal.

   Each bubble having its own END is the whole point. The first version gave them
   staggered starts but a shared finish at 0.90, so the late ones simply travelled
   faster and all eleven arrived together — on screen it read as one simultaneous
   opening, which is not what a stagger is. Now bubble 1 is finished and sitting still
   at 0.16 while bubble 11 has not begun until 0.56, so they land in sequence. The
   small ones (size 0.09-0.13) open in 0.07 — a quick pop, like a droplet — and only
   the last has size 1, so it is the one that finishes the coverage. */
const BUBBLES = [
  { dx:  0.00, dy:  0.00, start: 0.06, dur: 0.10, size: 0.18 },
  { dx: -0.08, dy: -0.06, start: 0.11, dur: 0.07, size: 0.09 },
  { dx:  0.11, dy: -0.09, start: 0.15, dur: 0.07, size: 0.11 },
  { dx: -0.21, dy: -0.17, start: 0.19, dur: 0.10, size: 0.26 },
  { dx:  0.19, dy: -0.23, start: 0.24, dur: 0.10, size: 0.23 },
  { dx: -0.13, dy:  0.12, start: 0.29, dur: 0.07, size: 0.12 },
  { dx: -0.27, dy:  0.19, start: 0.33, dur: 0.11, size: 0.30 },
  { dx:  0.28, dy:  0.13, start: 0.39, dur: 0.11, size: 0.26 },
  { dx:  0.33, dy: -0.05, start: 0.45, dur: 0.07, size: 0.13 },
  { dx:  0.04, dy: -0.31, start: 0.49, dur: 0.09, size: 0.20 },
  { dx:  0.00, dy:  0.02, start: 0.56, dur: 0.34, size: 1.00 },
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const track = (v, [a, b]) => clamp01((v - a) / (b - a));
/* Slow to start, quick through the middle, easing as it fills. A linear radius reads as
   a wipe; this reads as a lens. */
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function ZoomBridge({ children }) {
  const apertureRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (apertureRef.current) apertureRef.current.style.display = "none";
      return;
    }

    let queued = false;
    const paint = () => {
      queued = false;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const hold = document.getElementById("flavors-hold");
      const anchor = document.querySelector('[data-travel-to="1"]');
      const section = sectionRef.current;
      const aperture = apertureRef.current;
      if (!hold || !anchor || !section || !aperture) return;

      const box = anchor.getBoundingClientRect();
      if (box.width === 0) {                 // below lg the cards stack; no reveal
        aperture.style.visibility = "hidden";
        return;
      }

      // The pinned hold: 0 the moment the cards lock to the top of the frame, 1 when the
      // hold is spent and they let go. Measured from the hold's TOP: keying it to the
      // bottom left `a` at zero for the first 1400px of the pin, because the bottom does
      // not enter the viewport until the hold is nearly over.
      const h = hold.getBoundingClientRect();
      const a = clamp01(-h.top / Math.max(1, h.height - vh));

      // Aperture centre: the wordmark on the held card.
      const cx = box.left + (box.width * WORDMARK.x) / 100;
      const cy = box.top + (box.height * WORDMARK.y) / 100;
      // Radius that reaches the furthest corner from that point.
      const cover = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));

      // One mask layer per bubble. A hard 99%/100% stop keeps the edge crisp, so they
      // read as holes in the cards rather than as a soft glow.
      const mask = BUBBLES.map((b) => {
        const t = easeInOut(track(a, [b.start, b.start + b.dur]));
        const r = t * cover * b.size;
        const bx = cx + b.dx * vw;
        const by = cy + b.dy * vh;
        return `radial-gradient(circle ${r.toFixed(1)}px at ${bx.toFixed(1)}px ` +
               `${by.toFixed(1)}px, #000 99%, transparent 100%)`;
      }).join(", ");

      // Hidden with `visibility`, not `display`: the headline copy inside measures its own
      // letters (see splitHeadline in Section3), and a display:none box measures as nothing.
      // With visibility the layout is always there, so the copy is split once at load and
      // is pixel-identical to the stage's from the first frame the bubbles show it.
      // The aperture has to survive past the end of the hold. The sticky stage below is
      // still a full viewport away when the pin releases, so hiding it on `a` alone
      // snapped the photo from full frame down to a strip at the bottom. It hands over
      // only once that stage has actually docked.
      const docked = section.getBoundingClientRect().top <= 0;
      aperture.style.visibility = a <= 0.001 || docked ? "hidden" : "visible";
      aperture.style.maskImage = mask;
      aperture.style.webkitMaskImage = mask;

      /* Nothing to cross-fade any more. Section3 draws the photograph itself, at the
         scale and position the aperture finishes on, so hiding the aperture at the dock
         is still a no-op on screen. */
    };

    const request = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    const settle = setTimeout(paint, 400);
    return () => {
      clearTimeout(settle);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <>
      {/* The aperture rides above the page so the hole can be cut into the section above
          this one. Under the header's z-50 on purpose. */}
      <div
        ref={apertureRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        style={{ visibility: "hidden", willChange: "mask-image" }}
      >
        {/* The same photograph AND the same headline the pinned section opens on, so
            what the bubbles cut into is a finished frame rather than a bare picture.
            The photograph no longer drifts while they open: with the headline present
            there is plenty happening, and a headline sliding with the photo would read
            as the type moving rather than the camera. */}
        <img
          src={asset("ad-photo.jpg")}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0" style={{ containerType: "inline-size" }}>
          <S3Headline live />
        </div>
      </div>

      {/* The height is Section3's, not a number picked here: it budgets the pin in
          viewport heights (90 for the headline, 150 per flash) because that budget is
          what decides how fast the sequence feels, and then the section has to be one
          viewport taller than the travel it wants. Section3 reads its own progress off
          this element. */}
      <section ref={sectionRef} id="why-nola" className="relative z-20"
               style={{ height: `${S3_PIN_VH}vh` }}>
        <div className="sticky top-0 h-[100dvh] overflow-hidden">
          {children}
        </div>

        {/* One snap point per flash, at the scroll offset where that flash is fully in
            place. Let go anywhere near one and the browser finishes the rise instead of
            leaving it parked half way. They sit in the section's own flow, not in the
            sticky stage, because a sticky element's children move with it and would drag
            the snap position along. The headline's stretch of the pin has no targets on
            purpose: that one has to stay continuous. The pin travels the section's
            height less one viewport, so a point at progress q sits at travel * q. */}
        {S3_SNAP_AT.map((q) => (
          <div
            key={q}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 h-px w-px"
            style={{ top: `calc(${S3_TRAVEL_VH}vh * ${q.toFixed(4)})`,
                     scrollSnapAlign: "start" }}
          />
        ))}
      </section>
    </>
  );
}

export default ZoomBridge;
