import { useEffect, useRef } from "react";
import { asset } from "./assets";

/* Nola Soda — Hero
   Implemented from Figma (node 69:12). An orange poster: THREE small and high on the
   left, a huge italic `new` on the right, FLAVOURS beneath it, and the three cans
   standing through the middle. The sugar claim is now one italic serif line bottom
   left, with the paragraph under it and the buttons bottom right.

   Layering follows the design's own paint order: citrus and berry sit *behind* the
   type, tropical punch sits *in front* of all of it.

   Everything lives on a stage at the artboard's 1440x907 aspect, and every size is a
   multiple of one unit derived from the stage (below), never a viewport unit, so the
   whole composition scales as one piece. Nothing is size-capped — a cap froze the type
   while the % positions kept growing, which threw the proportions out.

   THE STAGE. Full width of the page (Daniel's frame 29:5 in Nova Soda — Hero: the
   poster's margins are the screen's edges), never taller than the viewport
   (`max-h-[100vh]`: SiteSteps shows one section per gesture and would skip a hero's
   tail), centred if the viewport is taller than the frame's 907/1440.

   THE UNIT. Every SIZE — type, cans, buttons, the paragraph's measure — is a multiple
   of `--u`, the frame's pixel scaled by whichever dimension is tighter:
   `min(100cqw / 1440, 100cqh / 907)`. On the frame's own ratio that is the frame,
   pixel for pixel. On a wider screen the height sets the unit, so nothing grows into
   anything else; on a taller screen the width does. It is the uniform scale the first,
   centred stage had — without its orange margins.

   POSITIONS are what adapt. The two text columns are pinned to the header's grid, so
   on a wide screen the room opens between them and the cans, never at the edges. The
   cans are ONE GROUP, placed from the stage's centre in units, so they keep the
   frame's overlaps and tilt against each other on every screen instead of drifting
   apart. Vertical positions are `top-%`; on a height-limited stage those equal the
   frame's px × unit exactly, so the vertical layout never compresses.

   Two versions before this one failed on screens Daniel had not tested: the
   height-locked centred stage left 422px of orange either side on 2560x1080, and a
   full-width stage with cqw type put FLAVOURS into the buttons on a 1080p browser
   window. This one was measured on ten viewports from 1024x768 to 3440x1440.

   The frame has no header; ours does, and the poster's top 100px is the room for it
   (the header ends at 88).

   The outer columns sit on the header's grid rather than the frame's own margins
   (39–42 left, 30–40 right on 1440): THREE, the sugar line and the paragraph at
   `--hdr-l`, `New`, FLAVOURS and the buttons at right-8. The frame centred THREE, New
   and FLAVOURS on their own x; here they are flush to the edge they read from.

   Base44 / bundler: add `export default Hero;` at the end of the file. */

/* Can placement solved from the design's crop maths: each source photo is drawn into
   a window at a known offset and scale, so the can's alpha bounds map to an exact
   artboard rect. Each entry is that *visible can* in FRAME PIXELS (1440x907): `x` and
   `y` its top-left, `w` its width; the PNG's own aspect (w0/h0) sets the height. The box
   is placed from the stage's centre — `50% + (x − 720) × unit` — and rotated about
   itself, so the three read as one group at any width. The PNGs are cropped to the can,
   so the image fills its box with no offset — the old padded exports needed per-can
   nudges, which is what used to make the cans jump size when the scroll animation took
   over. */
const CANS = [
  {
    src: asset("can-citrus-bloom.png"), alt: "Nola Soda citrus bloom",
    w0: 659, h0: 1912,
    x: 475.5, y: 249.1, w: 155.9,
    rot: -18.36, z: 10,
    bobRot: "1.6deg", bobLift: "3%", bobDur: "7.2s", bobDelay: "0s",
  },
  {
    src: asset("can-tropical-punch.png"), alt: "Nola Soda tropical punch",
    w0: 658, h0: 1905,
    x: 634.2, y: 161.4, w: 159.6,
    rot: 0, z: 50,
    bobRot: "-1.1deg", bobLift: "2.2%", bobDur: "6.1s", bobDelay: "-1.9s",
  },
  {
    src: asset("can-berry-breeze.png"), alt: "Nola Soda berry breeze",
    w0: 659, h0: 1905,
    x: 818.1, y: 234.6, w: 157.2,
    rot: 17.27, z: 20,
    bobRot: "1.3deg", bobLift: "2.8%", bobDur: "8s", bobDelay: "-3.4s",
  },
];
/* The unit, as a CSS length: the frame's px × --u. `--u` is set on the poster's inner
   layer (container units resolve against an ancestor, so not on the stage itself). */
const u = (px) => `calc(${px}*var(--u))`;

/* Type at lg: the frame's px in units (see `u`). Below lg: viewport clamps.
   Tracking is the frame's own: THREE at -8 on 148.47px (-0.054em), FLAVOURS at -10
   (-0.067em). THREE used to carry FLAVOURS's value by mistake. Even at the frame's
   values two pairs touch — the T's bar meets the H, the L's foot meets the A — so those
   two pairs get a kern of their own (PAIR) rather than loosening the whole word. */
const THREE_T = "font-normal not-italic text-white leading-[1.0189] " +
  "text-[clamp(2.25rem,8.5vw,4.25rem)] lg:text-[calc(148.47*var(--u))] tracking-[-0.054em]";
const NEW_T = "font-serif italic font-normal text-white leading-[0.6128] " +
  "text-[clamp(3rem,13vw,6.5rem)] lg:text-[calc(228.47*var(--u))] tracking-[-0.07441em]";
const FLAVOURS_T = "font-normal not-italic text-white leading-[0.9503] " +
  "text-[clamp(2.25rem,8.5vw,4.25rem)] lg:text-[calc(148.47*var(--u))] tracking-[-0.06735em]";
/* The extra room after a letter whose right side is a flat bar or foot. In em, so it
   scales with the word at every size, including the stacked layout. The word's own
   tracking (-0.067em) is still applied after the kerned letter, so the net room is the
   kern minus that: T–H nets ~0 and relies on the glyphs' own bearings (15px of air at
   1920); L–A needs far more because the A's leg comes down to meet the L's foot at the
   baseline — 0.16em nets ~0.09em, 22px at 1920 and 6px in the stacked layout, in line
   with the word's other gaps. Measured off screenshots, not guessed. */
const PAIR_TH = "mr-[0.045em]";
const PAIR_LA = "mr-[0.16em]";
/* New and FLAVOURS sit a touch inside the right inset. Their boxes end on the grid, but
   the eye reads the tall italic w and the round S as further right than the box, so
   against the whole frame they looked pushed out. 23 units is ~31px at 1920 — optical,
   Daniel's call, nudged up twice from 0.4cqw. The buttons keep the true inset; a pill's
   edge reads exactly where it is. */
const OPTICAL_R = "right-[calc(2rem+23*var(--u))]";
/* pb-[0.22em] is not decoration. Instrument Serif Italic at 0.915 line-height draws
   11.6px below its own line box at the poster size, and the scroll wipe's resting clip
   only allows 8% of the box — 4.6px on a box this short. The descenders of "grams" and
   "sugar" were being cut off before any scrolling happened. Padding the box is the fix
   rather than loosening the clip, because the clip is a percentage and the boxes it
   covers run from 57px to 140px tall, so no single percentage suits both. */
const SUGAR_T = "font-serif italic font-normal leading-[0.915] pb-[0.22em] " +
  "text-[clamp(1.5rem,6vw,2rem)] lg:text-[calc(46.99*var(--u))]";

/* One masked, rising word. */
function Rise({ children, delay = 0, className = "" }) {
  return (
    <span className={"rise-mask align-bottom " + className}>
      <span className="rise-item" style={{ transitionDelay: delay + "ms" }}>
        {children}
      </span>
    </span>
  );
}

/* A can: the outer box carries the reveal, the middle holds the design's static
   tilt, the inner drifts — three elements so no transform overwrites another. */
function Can({ can, delay, index }) {
  return (
    <div
      className="fade-up absolute"
      data-travel-from={index}
      data-travel-rot={can.rot}
      data-img-l="0%"
      data-img-t="0%"
      data-img-w="100%"
      style={{ left: `calc(50% + ${can.x - 720}*var(--u))`, top: u(can.y), width: u(can.w),
               aspectRatio: `${can.w0} / ${can.h0}`,
               zIndex: can.z, transitionDelay: delay + "ms" }}
    >
      <div className="h-full w-full" style={{ transform: "rotate(" + can.rot + "deg)" }}>
        <div
          className="nova-bob h-full w-full"
          style={{ "--bob-rot": can.bobRot, "--bob-lift": can.bobLift,
                   "--bob-dur": can.bobDur, "--bob-delay": can.bobDelay }}
        >
          {/* Drawn here at rest; TravelCan hides this and takes over once scrolled. */}
          <img
            src={can.src}
            alt={can.alt}
            width={can.w0}
            height={can.h0}
            className="absolute inset-0 h-full w-full max-w-none"
          />
        </div>
      </div>
    </div>
  );
}

/* The claim, the paragraph and the buttons — shared by the poster and the stacked
   layout, so the copy lives in one place. */
function SugarLine({ className = "" }) {
  return (
    <p className={SUGAR_T + " " + className}>
      <span className="text-white">Same two grams of sugar</span>
    </p>
  );
}

function Blurb({ className = "" }) {
  return (
    <p className={"leading-[1.2105] tracking-[-0.022em] font-medium text-white " + className}>
      Meet the summer lineup, prebiotic soda that tastes like the real thing and
      treats your gut like a friend
    </p>
  );
}

function Buttons({ className = "", size = "" }) {
  const base =
    "inline-flex items-center justify-center whitespace-nowrap rounded-full " +
    "font-bold tracking-[-0.03em] transition-colors duration-200 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white " +
    "focus-visible:ring-offset-2 focus-visible:ring-offset-nova-orange " + size;
  return (
    <div className={"flex " + className}>
      <a href="#shop" className={base + " bg-nova-pink text-nova-ink hover:bg-white"}>
        Get Early Access
      </a>
      <a href="#flavors"
         className={base + " border-[1.5px] border-white/80 text-white " +
                    "hover:border-white hover:bg-white hover:text-nova-ink"}>
        Find Your Flavor
      </a>
    </div>
  );
}

function Hero() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.dataset.inview = "true";
            io.disconnect();
          }
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative isolate min-h-[100vh] overflow-hidden"
      style={{ background: "#2A63CC" }}
    >
      <h1 className="sr-only">Three new flavours, same two grams of sugar</h1>

      {/* ---- lg: the poster — full width, 1440x907 aspect, never taller than the fold,
           centred if the viewport is taller ---- */}
      <div className="hidden min-h-[100vh] items-center lg:flex">
        <div className="relative w-full aspect-[1440/907] max-h-[100vh]" style={{ containerType: "size" }}>
         <div className="absolute inset-0" style={{ "--u": "min(100cqw / 1440, 100cqh / 907)" }}>
          {/* THREE — flush to the header's inset (the frame centred it at 17%) */}
          <div aria-hidden="true" data-hero-wipe="2"
               className="absolute left-[var(--hdr-l,2rem)] top-[12.128%] z-30">
            <Rise delay={0} className={THREE_T}><span className={PAIR_TH}>T</span>HREE</Rise>
          </div>

          {/* the huge italic `new` — right edge on the grid (the frame centred it at 86%) */}
          <div aria-hidden="true" data-hero-wipe="1"
               className={`absolute ${OPTICAL_R} top-[52.591%] z-30`}>
            <Rise delay={90} className={NEW_T}>New</Rise>
          </div>

          {/* the lineup */}
          {CANS.map((can, i) => (
            <Can key={can.src} can={can} index={i} delay={240 + i * 70} />
          ))}

          <div aria-hidden="true" data-hero-wipe="0"
               className={`absolute ${OPTICAL_R} top-[69.680%] z-40`}>
            <Rise delay={180} className={FLAVOURS_T}>F<span className={PAIR_LA}>L</span>AVOURS</Rise>
          </div>

          {/* The claim and the paragraph sit 1.0% lower than the frame (82.470 / 87.652).
              Level with the buttons' bottom edge (1.9%) measured right but read too low —
              a paragraph's last line carries less weight than a pill's edge — so it came
              back up halfway. Daniel's call, by eye. */}
          <div aria-hidden="true" data-hero-wipe="0"
               className="fade-up absolute left-[var(--hdr-l,2rem)] top-[83.470%] z-40"
               style={{ transitionDelay: "360ms" }}>
            <SugarLine />
          </div>

          <div aria-hidden="true" data-hero-wipe="0"
               className="fade-up absolute left-[var(--hdr-l,2rem)] top-[88.652%] z-40 w-[calc(448*var(--u))]"
               style={{ transitionDelay: "480ms" }}>
            <Blurb className="text-[calc(19*var(--u))]" />
          </div>

          <div data-hero-wipe="0"
               className="fade-up absolute right-8 top-[88.423%] z-40"
               style={{ transitionDelay: "540ms" }}>
            <Buttons className="gap-[calc(12*var(--u))]"
                     size="h-[calc(56*var(--u))] px-[calc(36*var(--u))] text-[calc(16*var(--u))]" />
          </div>
         </div>
        </div>
      </div>

      {/* ---- below lg: the same pieces, stacked ---- */}
      <div className="flex min-h-[100vh] flex-col justify-center gap-2 px-4 pb-16 pt-28 sm:px-6 lg:hidden">
        <div aria-hidden="true">
          <Rise delay={0} className={THREE_T}><span className={PAIR_TH}>T</span>HREE</Rise>
        </div>
        <div aria-hidden="true" className="text-right">
          <Rise delay={90} className={NEW_T}>New</Rise>
        </div>
        <div className="fade-up my-2 flex items-end justify-center gap-1" style={{ transitionDelay: "220ms" }}>
          {CANS.map((can, i) => (
            <div
              key={can.src}
              className="nova-bob w-[26%]"
              style={{ "--bob-rot": can.bobRot, "--bob-lift": can.bobLift,
                       "--bob-dur": can.bobDur, "--bob-delay": can.bobDelay,
                       zIndex: can.z }}
            >
              <img src={can.src} alt={can.alt} width={can.w0} height={can.h0}
                   className="h-auto w-full"
                   style={{ transform: "rotate(" + [-12, 0, 11][i] + "deg)" }} />
            </div>
          ))}
        </div>
        <div aria-hidden="true">
          <Rise delay={180} className={FLAVOURS_T}>F<span className={PAIR_LA}>L</span>AVOURS</Rise>
        </div>
        <div className="fade-up mt-4" style={{ transitionDelay: "300ms" }}>
          <SugarLine />
        </div>
        <div className="fade-up mt-2" style={{ transitionDelay: "480ms" }}>
          <Blurb className="max-w-[475px] text-[17px] sm:text-[19px]" />
        </div>
        <div className="fade-up mt-6" style={{ transitionDelay: "540ms" }}>
          <Buttons className="w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center"
                   size="h-14 px-9 text-[16px]" />
        </div>
      </div>
    </section>
  );
}

export default Hero;
export { CANS, PAIR_TH, PAIR_LA };