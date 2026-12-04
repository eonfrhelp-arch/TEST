import { useEffect, useRef } from "react";
import { asset } from "./assets";

/* Nola Soda — the travelling cans
   The site carries three cans. Each is rendered once here and moves from its place in
   the hero to its slot in the flavour card as you scroll.

   They live in a `position: fixed` layer at the app root, outside both sections, so
   neither section's stacking or clipping can trap them. Each frame every can measures
   two live anchors — `data-travel-from="i"` in the hero and `data-travel-to="i"` in
   the card — and interpolates rect to rect, plus rotation (the hero tilts straighten
   as the can settles into its card).

   One scroll timeline, two phases, which is what removes the layering problem rather
   than hiding it:

     Phase 1 — the hero type wipes away, clipped bottom-to-top.
     Phase 2 — only once the type is gone, the cans hand over to this fixed layer and
               travel to their cards.

   A fixed layer paints above the whole hero, so a can the design puts *behind*
   FLAVOURS would flip in front of it the moment it moves here, and a fixed layer
   cannot be interleaved into the hero's stacking context (the sticky wrapper closes
   it). Sequencing it away is exact: by the time the handover happens the word is no
   longer drawn, and the can has not yet reached the flavour section either, so
   neither z-order it could conflict with is on screen. The swap is a no-op visually,
   with no dissolve needed.

   The float keeps running the whole way, including after landing, on a nested element
   so the drift never overwrites the travel transform.
   Base44 / bundler: add `export default TravelCan;` at the end of the file. */

const TRAVEL_CANS = [
  { src: asset("can-citrus-bloom.png"),   alt: "Nola Soda citrus bloom",
    bobRot: "1.6deg",  bobLift: "3%",   bobDur: "7.2s" },
  { src: asset("can-tropical-punch.png"), alt: "Nola Soda tropical punch",
    bobRot: "-1.1deg", bobLift: "2.2%", bobDur: "6.1s" },
  { src: asset("can-berry-breeze.png"),   alt: "Nola Soda berry breeze",
    bobRot: "1.3deg",  bobLift: "2.8%", bobDur: "8s" },
];

const clampT = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/* easeInOutCubic — leaves the hero gently, settles into the card without a snap. */
const easeInOutT = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* The hero type leaves in three waves, lowest first, matching the 69:12 composition:
   FLAVOURS and everything under it, then the big italic `new`, then THREE. Group 0
   wipes fastest because berry breeze sits behind FLAVOURS — mid-wipe a band of
   letter-tops lies across the can, and the longer it shows the more it reads as an
   artifact. Nothing sits behind groups 1 and 2, so they can take their time.

   The spans look oddly long because the clip travels 160% of the box, not 100%: the
   big italic `New` draws well above its own box top, so a wipe that stopped at the box
   top left slivers of the N and w hanging in mid-air. The rate is what reads, so the
   spans are scaled by the same factor as the distance and nothing changes on screen
   except that the leftovers go. */
const WIPE_TRAVEL = 160;        // % of the box height the clip edge crosses
const WIPE_TOP = -45;           // headroom for glyphs drawn above the box
const WIPE_GROUPS = [
  { delay: 0, span: 0.148 },    // FLAVOURS + the sugar line, blurb and buttons
  { delay: 0.055, span: 0.252 }, // `new`
  { delay: 0.11, span: 0.252 }, // THREE
];

function TravelCan() {
  const boxRefs = useRef([]);
  const rotRefs = useRef([]);
  const imgRefs = useRef([]);
  const zRankRef = useRef(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let queued = false;

    const paint = () => {
      queued = false;
      const vh = window.innerHeight;
      const sy = window.scrollY || document.documentElement.scrollTop || 0;

      // Phase 1: wipe the hero type out, bottom edge rising to the top. The side
      // insets stay negative so italic overhang and ascenders are never clipped.
      // Both spans are short on purpose. The handover has to land in the window where
      // the flavour section has not yet risen to the cans' bottoms, or their lower
      // edge flips in front of it; measured against the lowest can, that window closes
      // just past 0.185vh of scroll. The wipe finishes a little before that, so the
      // word is provably gone rather than merely almost gone when the cans move.
      const travelStart = vh * 0.185;

      // Each group leaves in turn, lowest first: FLAVOURS and the CTA under it, then
      // the side labels, then THREE / NEW. Spans are in fractions of the viewport
      // height, so the whole exit is scroll-distance based rather than pixel based.
      //
      // Group 0 wipes faster than the rest on purpose. The two outer cans sit *behind*
      // FLAVOURS, so mid-wipe a thin band of letter-tops lies across them; the longer
      // that band is on screen the more it reads as an artifact. Groups 1 and 2 have no
      // can behind them, so they can take their time.
      WIPE_GROUPS.forEach((g, group) => {
        const q = still ? 1 : clampT((sy - vh * g.delay) / (vh * g.span), 0, 1);
        // `inset(50%)` rather than a crossed-over rect: a shape with inverted edges
        // is not reliably empty across engines, and this one provably is.
        const b = -8 + q * WIPE_TRAVEL;
        const clip = b >= 100 - WIPE_TOP
          ? "inset(50%)"
          : `inset(${WIPE_TOP}% -10% ${b.toFixed(2)}% -10%)`;
        document
          .querySelectorAll(`[data-hero-wipe="${group}"]`)
          .forEach((el) => { el.style.clipPath = clip; });
      });

      // All three fixed boxes shared one z-index, so paint order fell back to DOM
      // order and berry breeze jumped in front of tropical punch the instant it handed
      // over — the hero puts it behind. Rank the boxes by the z-index the hero actually
      // renders with, read from the anchors rather than duplicated here, so the order
      // is identical on both sides of the handover and follows the design if it moves.
      // The band stays tight above the page sections and below the header's z-50.
      if (!zRankRef.current) {
        const heroZ = TRAVEL_CANS.map((_, i) => {
          const el = document.querySelector(`[data-travel-from="${i}"]`);
          return el ? Number(getComputedStyle(el).zIndex) || 0 : null;
        });
        if (heroZ.some((z) => z !== null)) {
          const rank = [];
          heroZ
            .map((z, i) => i)
            .sort((a, b) => (heroZ[a] || 0) - (heroZ[b] || 0))
            .forEach((i, r) => { rank[i] = 30 + r; });
          zRankRef.current = rank;
        }
      }

      TRAVEL_CANS.forEach((_, i) => {
        const box = boxRefs.current[i];
        const rotor = rotRefs.current[i];
        if (!box) return;

        const from = document.querySelector(`[data-travel-from="${i}"]`);
        const to = document.querySelector(`[data-travel-to="${i}"]`);
        const heroArt = from && from.querySelector("img");

        // Below lg the hero anchor is display:none — nothing to travel from, so the
        // card shows its own can and this layer stays out of the way.
        if (!from || !to || from.getBoundingClientRect().width === 0) {
          box.style.display = "none";
          if (heroArt) heroArt.style.visibility = "";
          return;
        }

        const a = from.getBoundingClientRect();
        const b = to.getBoundingClientRect();

        // Phase 2: travel, measured from where the wipe ended so p is exactly 0 at
        // the handover — otherwise the can would jump to a part-travelled position.
        //
        // The stagger is a difference in *speed*, not in start time. Delaying the
        // later cans meant they handed over further down the page, by which point the
        // flavour section had risen behind them and their lower edge flipped in front
        // of it. Starting all three together keeps every handover inside the safe
        // window; the differing speeds still land them one after another.
        const speed = 1 - i * 0.12;
        const raw = (sy - travelStart) / (vh * 0.61);
        const p = still ? 1 : clampT(raw * speed, 0, 1);

        // Hand the can back to the hero while nothing has moved yet, so the hero's
        // own layering (FLAVOURS in front) still reads.
        if (p <= 0.0005) {
          box.style.display = "none";
          if (heroArt) heroArt.style.opacity = "";
          return;
        }
        // The type is already gone by now, so a straight swap is invisible.
        box.style.display = "";
        if (zRankRef.current) box.style.zIndex = String(zRankRef.current[i]);
        box.style.opacity = "1";
        if (heroArt) heroArt.style.opacity = "0";

        const e = easeInOutT(p);
        const x = a.left + (b.left - a.left) * e;
        const y = a.top + (b.top - a.top) * e;
        const w = a.width + (b.width - a.width) * e;
        const h = a.height + (b.height - a.height) * e;

        box.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        box.style.width = `${w}px`;
        box.style.height = `${h}px`;

        // Draw the artwork exactly as the hero does. These PNGs carry transparent
        // padding, so the box is the *visible* can and the image overflows it; letting
        // the image just fit the box (object-contain) would shrink the can the instant
        // the hero handed over — that was the pop at the start of the scroll.
        const art = imgRefs.current[i];
        if (art && from.dataset.imgW) {
          art.style.left = from.dataset.imgL;
          art.style.top = from.dataset.imgT;
          art.style.width = from.dataset.imgW;
        }

        // The hero tilt straightens on the way into the card.
        if (rotor) {
          const rot = parseFloat(from.dataset.travelRot || "0") * (1 - e);
          rotor.style.transform = `rotate(${rot}deg)`;
        }
      });
    };

    const request = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // The hero reveal and the card art loading both shift the anchors.
    const t = setTimeout(paint, 400);
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <>
      {TRAVEL_CANS.map((can, i) => (
        <div
          key={can.src}
          ref={(n) => (boxRefs.current[i] = n)}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-30"
          style={{ display: "none", willChange: "transform" }}
        >
          <div ref={(n) => (rotRefs.current[i] = n)} className="h-full w-full">
            <div
              className="nova-bob relative h-full w-full"
              style={{ "--bob-rot": can.bobRot, "--bob-lift": can.bobLift,
                       "--bob-dur": can.bobDur }}
            >
              <img
                ref={(n) => (imgRefs.current[i] = n)}
                src={can.src}
                alt=""
                width="393"
                height="1031"
                className="absolute max-w-none
"
              />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export default TravelCan;
