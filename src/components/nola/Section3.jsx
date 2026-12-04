import { useEffect, useRef } from "react";
import { asset } from "./assets";

/* Nola Soda — Section 3, "Why it's different"

   Built from Daniel's six Figma frames (12:164, 12:247, 12:307, 12:328, 12:284,
   12:188). Frame 1 is the photograph with the headline on it; frames 2-6 are the split
   state, and between them only five things change — the block colour, the strip colour,
   the numeral SVG and its box, and the caption. So the split state is built once and the
   five frames are the FLASHES table below.

   ZoomBridge owns the pin and the bubble reveal that hands over to this. Everything here
   lives inside that one pinned viewport and is driven by a single scroll timeline:

     first 90vh   the headline leaves letter by letter, each on its own clock, driven by
                  the scroll. It has this stretch of the pin to itself, so there is no
                  getting past it until every letter has gone
     next 60vh    the moment the last letter goes, flash 1 comes in from the LEFT and
                  pushes the photograph right, with the header pulling its left edge in
                  to meet it. It runs on whichever is further along, its own 950ms clock
                  or the scroll — so stopping dead brings it in by itself, and scrolling
                  on brings it in sooner. This push happens ONCE in the whole sequence:
                  from here the photograph and the header never move again
     4 x 150vh    flashes 2-5, each rising from BELOW and pushing the one before it up
                  out of the frame, back under the scroll's control

   The headline is already on the photograph before any of this: ZoomBridge draws the
   same headline inside the bubble mask, so the bubbles reveal a finished frame rather
   than a bare picture and nothing has to fade in at the handover.

   Geometry is Daniel's, in percentages of his 1920x1200 frame so it holds at any window
   size, and display type is sized in cqw against the frame or the panel — never a fixed
   px, never a clamp maximum, per DESIGN.md.

   Base44 / bundler: add `export default Section3;` at the end of the file. */

/* His hexes, not the tokens. Four of them are a hair off the palette — #FE5D34 against
   nova-orange #2A63CC, #054B05 (inside flash-5g.svg) against nova-ink #024B00, #A4CFF6
   against nova-sky #A3CFF7, #4B88FC against nova-blue #488AFF. The numerals are exported
   SVGs with those values baked in, so a panel painted from the token would sit a shade
   off its own numeral. Within the section that consistency matters more; whether to pull
   the whole palette onto these values is Daniel's call.

   Every one of these, and all five SVGs in assets/flash-*.svg, is now a straight export
   from the frames — nothing here is hand-edited any more. */
const FLASHES = [
  {
    /* This one and the last swapped palettes; both frames now carry the swap, so these
       come straight off them like every other value here. */
    key: "sugar",
    block: "#F6DA0E", strip: "#EFBAF5",              // yellow block, pink strip
    art: asset("flash-2g.svg"), alt: "2g",
    box: { x: 11.1111, y: 4.7500, w: 74.8047, h: 71.9764 },
    caption: "Of sugar", captionColor: "#024B00",
  },
  {
    /* The other half of that swap. */
    key: "sweeteners",
    block: "#024B00", strip: "#A4CFF6",              // ink block, sky strip
    art: asset("flash-no.svg"), alt: "NO",
    box: { x: 11.7886, y: 3.6667, w: 79.0098, h: 73.7500 },
    caption: "Fake sweeteners", captionColor: "#7A2405",
  },
  {
    key: "calories",
    /* Pink block and yellow strip, so this panel does not repeat the green of the one
       before it. The numeral's own sky blue is too light on pink (1.1:1), so it is recoloured
       to the ink green through a mask — 4.6:1 on the pink; the caption is 10:1 on the yellow. */
    block: "#EFBAF5", strip: "#F6DA0E",              // pink block, yellow strip
    /* The numeral arrives already painted ink green (Daniel, 2026-09-14), so it is a plain
       image at the same box as before — no CSS mask, which is what iOS failed to render. */
    art: "https://media.base44.com/images/public/6aa05de73547a8765d4f033a/3abece669_numeral-2.png", alt: "40",
    box: { x:  6.2331, y: 4.8567, w: 83.2662, h: 72.5598 },
    caption: "Calories in a can", captionColor: "#013300",
  },
];

/* Read off the frames, and re-read after Daniel's pass over all five. What moved that
   time: every numeral box except 100%, and the caption on all five — down from 1018 to
   1026, tracking from 10% to 1%, leading from 1.2 to 0.98.

   The block is 985 of 1200 on every flash except 100% — that one comes in at 983 five
   pixels above the frame, which puts its strip edge seven pixels higher than the other
   four. On a hard colour boundary that jumps as the flashes pass, so all five are
   normalised to 985 at 0. */
const PANEL_W = 38.4375;      // 738 / 1920
const BLOCK_H = 82.0833;      // 985 / 1200
/* The middle of the strip — the panel below the colour block — which is the one vertical
   the three captions can share. */
const CAPTION_Y = (BLOCK_H + 100) / 2;
const HEADER_L = 39.5833;     // 760 / 1920 — the panel plus his 22px gap
const PHOTO_TO = 19.3100;     // the image's left edge in the split state, % of frame

/* The headline's rotated bounding box, and the two faces inside it. */
/* y is the only thing Daniel moved in the new Headline frame (12:166): 209.69 / 1200. The
   sizes, leading, tracking, rotation and colours all came back identical to what was here. */
const HEAD = { x: 2.7083, y: 17.4742, w: 29.5821, h: 20.8370, rot: -7.82 };

const IMG_RATIO = 1672 / 941;  // ad-photo.jpg

const clamp01 = (v) => Math.min(1, Math.max(0, v));
/* The guard on the denominator is not paranoia: the gate below can, in principle, land
   on the very end of the range, and (v-a)/(b-a) with a === b is NaN, which propagates
   into every transform and blanks the section. */
const track = (v, [a, b]) => (b - a <= 1e-6 ? (v >= b ? 1 : 0) : clamp01((v - a) / (b - a)));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
/* Sine, not cubic. Both start and end at rest, but cubic gets there by running twice as
   fast as its own average through the middle, and on something the size of a full-height
   panel that middle is what you notice. Sine peaks at 1.57x and reads as calm. */
const easeInOutSine = (t) => 0.5 * (1 - Math.cos(Math.PI * t));

/* Deterministic jitter, so the letters leave like bubbles rather than like a wave, and
   leave the same way every time. */
const jitter = (i) => {
  const n = Math.sin(i * 12.9898) * 43758.5453;
  return n - Math.floor(n);
};

/* The pin's budget, in viewport heights, because that is the unit that decides how fast
   any of this FEELS. A flash travels a full viewport height; how quick that looks is
   entirely how much scrolling it takes.

   The first version gave each flash 74vh, of which 52vh was movement — so the panel
   crossed 100vh of screen while the finger moved 52vh, and with a cubic ease peaking at
   twice its own average it hit nearly 4x the scroll speed. That is what read as "super
   fast". At 150vh a step, with 105vh of it moving and a sine ease that peaks at 1.57x,
   the panel tops out at about 1.5x the scroll — it stays under the hand.

   These two numbers are the speed dial. Smaller is quicker. */
const HEAD_VH = 90;            // the headline's letter-by-letter exit
const ENTER_VH = 60;           // flash 1's entrance holds this much scroll (see below)
const STEP_VH = 150;           // one flash: arrive, then settle
const AUTO_MS = 950;           // how long flash 1 takes if you simply stop scrolling
/* One step per handover, so the budget follows the table: drop a flash and the pin gets
   shorter rather than leaving a dead stretch at the end. The hard-coded 4 that used to be
   here — and in the two other places below — is what would have broken the moment the
   table changed length. */
const S3_STEPS = FLASHES.length - 1;
const S3_TRAVEL_VH = HEAD_VH + ENTER_VH + STEP_VH * S3_STEPS;
const S3_PIN_VH = S3_TRAVEL_VH + 100;   // the section, one viewport taller than its travel

const HEAD_OUT = [0, HEAD_VH / S3_TRAVEL_VH];
/* Flash 1's entrance owns this stretch of the pin even though a clock is what usually
   drives it. Giving it no scroll at all was a mistake: the four flashes after it were
   then measured from wherever the scroll happened to be when the clock finished, so
   anyone who kept scrolling through those 950ms — which is most people — moved every
   landing away from its snap point, and the snap dropped them between two states. With
   a stretch of its own, the scroll that passes during the entrance is absorbed here and
   the four landings sit at fixed, known places. */
const ENTER = [HEAD_OUT[1], (HEAD_VH + ENTER_VH) / S3_TRAVEL_VH];
const STACK = [ENTER[1], 1];   // the flash index runs 0 -> S3_STEPS across this
/* Each flash does its travelling in the first 70% of its own step and sits still for
   the rest, so stopping mid-scroll usually leaves it looking landed rather than parked
   half way. The snap points below finish the job. */
const STEP_MOVE = 0.7;

/* Where each flash is settled, as a fraction of the pin. ZoomBridge turns these into
   scroll-snap targets: let go anywhere near one and the browser carries the flash the
   rest of the way home instead of leaving it parked mid-rise.

   The point is the MIDDLE of that flash's still stretch, not the step boundary. A flash
   finishes arriving at STEP_MOVE through its step and then sits until the step ends, so
   the boundary is the last instant it is still landed — snap there and the next scroll
   pixel immediately starts the next flash moving. Halfway through the still stretch
   leaves room on both sides.

   The headline's stretch of the pin gets no targets on purpose: it has to stay
   continuous, because scroll should always equal action. */
const S3_SNAP_AT = [
  /* Flash 1 is settled from wherever its entrance completed through to the end of its
     own stretch, and the end of that stretch is the last place it is settled alone. */
  STACK[0],
  ...Array.from({ length: S3_STEPS }, (_, i) =>
    STACK[0] + ((i + (1 + STEP_MOVE) / 2) / S3_STEPS) * (STACK[1] - STACK[0])),
];

/* The step BOUNDARIES — where a flash is exactly landed and the next has not begun.
   SiteSteps turns these into its stops, so the scroll table and this section agree about
   how many flashes there are from one place instead of two. */
const S3_STOP_AT = [
  STACK[0],
  ...Array.from({ length: S3_STEPS }, (_, i) =>
    STACK[0] + ((i + 1) / S3_STEPS) * (STACK[1] - STACK[0])),
];

/* The headline, drawn twice: once here inside the pinned stage where the scroll drives
   it, and once by ZoomBridge inside the bubble mask, so the bubbles reveal a finished
   frame instead of a bare photograph. Same component, same numbers, no second copy of
   the geometry to keep in step. The masked one gets no refs and is never animated.

   The wrapper carries Daniel's rotated bounding box; the inner block is what turns,
   about its own centre, exactly as the frame has it. */
/* One headline, drawn twice, rendered ONCE.

   The letters leave one by one, which needs one element per letter — and one element per
   letter normally costs the kerning, because every span becomes its own layout box. So
   the letters are measured in the kerned line FIRST and then placed at the positions that
   measurement gave. Nothing shifts; the spacing is the font's own.

   Two things this has to get right: fonts must have loaded (Instrument Serif Italic at
   this size measures nothing like the fallback), and the measurement must happen with the
   rotation off, because a Range inside a rotated element reports the rotated box.

   And a third, which is why this lives here and not inside Section3: BOTH copies of the
   headline go through it — the one in the pinned stage and the one ZoomBridge draws inside
   the bubble mask. They used to differ: the mask's copy was two plain text runs, the
   stage's was twenty composited spans (each letter has will-change so it can animate),
   sitting inside a rotated block. Layout said they were identical to the pixel — measured,
   every letter, dx = dy = 0 — and yet at the hand-over, when the mask hides and the stage
   shows, the text visibly shifted by a hair. Chrome does not rasterise a plain text run
   and twenty individually composited letters under a rotation the same way: each layer is
   rastered on its own and placed by the compositor, and its position gets quantised. That
   hair is what Daniel kept seeing as "the text jumps a little before it rises", and no
   amount of scroll-controller work could touch it because the scroll was never involved.
   Same DOM, same layers, same raster — now the hand-over has nothing to swap. */
function splitHeadline(block, lineEls) {
  const spin = block.style.transform;
  block.style.transform = "none";

  /* Measure everything before placing anything. A run measured at a degenerate size
     — a hidden tab, a zero-width container, a font that has not arrived — reports every
     character at x=0, and placing spans from that collapses the headline to nothing and
     leaves it collapsed. So: measure, and if a line has no width, put the plain text
     back and say so. */
  block.style.width = "";
  block.style.height = "";
  lineEls.forEach((el) => {
    if (!el) return;
    el.style.position = "";
    el.style.width = "";
    el.style.height = "";
    el.textContent = el.dataset.text;
  });
  /* The block's own box, captured while the lines still hold real text. Absolutely
     positioned letters contribute nothing to layout, so without pinning this the block
     shrinks to whatever the explicit line widths happen to be and the whole headline
     drifts a few pixels off Daniel's frame. */
  const natural = block.getBoundingClientRect();

  const measured = [];
  let ok = true;
  lineEls.forEach((el) => {
    if (!el) return;
    const text = el.dataset.text;
    const node = el.firstChild;
    const box = el.getBoundingClientRect();
    if (box.width < 1) { ok = false; return; }
    const found = [];
    for (let i = 0; i < text.length; i++) {
      if (text[i] === " ") continue;
      const r = document.createRange();
      r.setStart(node, i);
      r.setEnd(node, i + 1);
      const cr = r.getBoundingClientRect();
      found.push({ ch: text[i], x: cr.left - box.left, y: cr.top - box.top });
    }
    measured.push({ el, box, found });
  });

  if (!ok) {
    block.style.transform = spin;
    return null;
  }

  const letters = [];
  measured.forEach(({ el, box, found }, line) => {
    el.textContent = "";
    el.style.position = "relative";
    el.style.width = `${box.width}px`;
    el.style.height = `${box.height}px`;
    found.forEach((c) => {
      const s = document.createElement("span");
      s.textContent = c.ch;
      s.style.cssText =
        `position:absolute;left:${c.x}px;top:${c.y}px;white-space:pre;` +
        `will-change:transform,opacity`;
      el.appendChild(s);
      letters.push({ el: s, line });
    });
  });
  block.style.width = `${natural.width}px`;
  block.style.height = `${natural.height}px`;
  block.style.transform = spin;
  return letters;
}

/* Sizes are in cqw, so every letter position changes with the container — and it is
   the CONTAINER, not the window, so a ResizeObserver is the right signal. It also covers
   a first run at a size that cannot be measured, which fires again the moment the box has
   a width. A failed run is retried only while the box HAS a size — a box with none (the
   mask's copy while the aperture is hidden below lg) simply waits for the observer. */
function useSplitHeadline(blockRef, lineRefs, lettersRef, enabled) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const attempt = () => {
      const block = blockRef.current;
      if (!block) return false;
      const letters = splitHeadline(block, lineRefs.current);
      if (lettersRef) lettersRef.current = letters || [];
      return !!letters;
    };
    const sized = () => {
      const p = blockRef.current && blockRef.current.parentElement;
      return !!p && p.getBoundingClientRect().width > 0;
    };
    let t = null;
    const retry = () => { clearTimeout(t); t = setTimeout(() => { if (!attempt() && sized()) retry(); }, 140); };
    const kick = () => { if (!attempt() && sized()) retry(); };

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(kick);
    else kick();

    const target = blockRef.current && blockRef.current.parentElement;
    const ro = target && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => { clearTimeout(t); t = setTimeout(kick, 140); })
      : null;
    if (ro) ro.observe(target);
    window.addEventListener("resize", kick);
    return () => {
      clearTimeout(t);
      if (ro) ro.disconnect();
      window.removeEventListener("resize", kick);
    };
  }, [enabled]);
}

function S3Headline({ blockRef = null, lineRefs = null, lettersRef = null, live = false }) {
  /* `live` is the mask's copy: it splits itself so it renders exactly like the stage's,
     and nobody animates it. The stage passes its own refs and gets the letters back. */
  const ownBlock = useRef(null);
  const ownLines = useRef([]);
  const block = blockRef || ownBlock;
  const lines = lineRefs || ownLines;
  useSplitHeadline(block, lines, lettersRef, live || !!blockRef);
  const line = (i) => (el) => { lines.current[i] = el; };
  return (
    <div className="pointer-events-none absolute flex items-center justify-center"
         style={{ left: `${HEAD.x}%`, top: `${HEAD.y}%`,
                  width: `${HEAD.w}%`, height: `${HEAD.h}%` }}>
      <div ref={block} className="flex-none whitespace-nowrap"
           style={{ transform: `rotate(${HEAD.rot}deg)`, willChange: "opacity" }}>
        <div
          ref={line(0)}
          data-text="SODA THAT"
          /* Ink green on the sky, not white: white on this blue measures about 2.6:1. The
             two voices are still the two faces, which is what the frame distinguishes. */
          className="font-bold not-italic text-nova-ink"
          style={{ fontSize: "4.7433cqw", lineHeight: 0.86, letterSpacing: "-0.055em" }}
        >
          SODA THAT
        </div>
        <div
          ref={line(1)}
          data-text="Likes you back"
          className="font-serif font-normal italic"
          style={{ fontSize: "6.3370cqw", lineHeight: 0.8, letterSpacing: "-0.05em",
                   color: "#024B00" }}
        >
          Likes you back
        </div>
      </div>
    </div>
  );
}

function Section3() {
  const photoRef = useRef(null);
  const headRef = useRef(null);       // the rotated headline block
  const lineRefs = useRef([]);
  const flashRefs = useRef([]);
  const lettersRef = useRef([]);      // [{ el, line }]

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let queued = false;
    /* Flash 1's entrance is the one thing here that is not scroll-driven, so it needs a
       frame loop of its own for the ~950ms it runs. */
    const auto = { t0: 0, e: 0, live: false };
    const clock = () => { paint(); if (auto.live) requestAnimationFrame(clock); };

    const paint = () => {
      queued = false;
      const section = document.getElementById("why-nola");
      const photo = photoRef.current;
      if (!section || !photo) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const b = section.getBoundingClientRect();
      const p = clamp01(-b.top / Math.max(1, b.height - vh));

      /* Flash 1's entrance takes whichever is further along: the scroll, or its own
         clock. Stop scrolling the instant the last letter goes and the clock carries it
         in by itself, which is the automatic entrance Daniel asked for. Keep scrolling
         and the scroll gets there first. Either way it is fully in by the end of its own
         stretch, so what follows always starts from the same place. */
      const past = p >= HEAD_OUT[1] - 1e-6;
      if (!past) { auto.live = false; auto.e = 0; }
      else if (auto.e < 1 && !auto.live) {
        auto.live = true;
        auto.t0 = performance.now();
        auto.e = reduce ? 1 : 0;
        if (reduce) auto.live = false;
        else requestAnimationFrame(clock);
      }
      if (auto.live) {
        auto.e = clamp01((performance.now() - auto.t0) / AUTO_MS);
        if (auto.e >= 1) auto.live = false;
      }
      const byScroll = track(p, ENTER);
      const enter = reduce
        ? Math.max(auto.e, byScroll)
        : Math.max(easeInOutSine(auto.e), easeInOutSine(byScroll));

      /* The flash index for the four that are purely on the scroll. 0 is "flash 1 in
         place"; 4 is the last one landed. Each step gets its own ease so a flash arrives
         and settles instead of drifting past. */
      const raw = track(p, STACK) * S3_STEPS;
      const step = Math.min(S3_STEPS - 1, Math.floor(raw));
      const frac = Math.min(1, (raw - step) / STEP_MOVE);
      const t = step + (reduce ? frac : easeInOutSine(frac));

      /* The photograph: cover, then pushed right. Its scale never changes — only the
         left edge moves, from centred to 19.31% of the frame, which is what puts the
         hands in the middle of the window the panel leaves behind. */
      const imgW = Math.max(vw, vh * IMG_RATIO);
      const imgH = imgW / IMG_RATIO;
      const push = enter;
      const from = (vw - imgW) / 2;
      const to = (PHOTO_TO / 100) * vw;
      photo.style.width = `${imgW}px`;
      photo.style.height = `${imgH}px`;
      photo.style.transform =
        `translate3d(${(from + (to - from) * push).toFixed(1)}px, ` +
        `${((vh - imgH) / 2).toFixed(1)}px, 0)`;

      /* The header pulls its left edge in on the same move. Only the left edge: his
         frames keep the right edge at 1888, which is the 32px inset it already has.

         And it lets go again on the way out. `push` never comes back down — past the end of
         the pin the progress is clamped at 1 — so the header stayed narrow for the whole
         rest of the page once you had been through here. `release` is this section's own
         exit: its bottom edge travels from a full viewport down to zero across exactly the
         step that hands over to reviews, so the header widens back to its 32px inset in
         step with the section leaving rather than snapping at some boundary. */
      const release = clamp01(b.bottom / vh);
      const hdrTo = (HEADER_L / 100) * vw;
      document.documentElement.style.setProperty(
        "--hdr-l", `${(32 + (hdrTo - 32) * push * release).toFixed(1)}px`);


      /* The headline: in, then out letter by letter. */
      const head = headRef.current;
      if (head) {
        const letters = lettersRef.current;
        if (reduce || letters.length === 0) {
          head.style.opacity = String(1 - track(p, HEAD_OUT));
        } else {
          const q = track(p, HEAD_OUT);
          const n = letters.length;
          letters.forEach((L, i) => {
            /* Each letter owns a 0.42-wide slice of the exit, its start spread across
               the first 0.42 by index with a little jitter on top, so the last one to go
               finishes exactly as the exit does.

               TRAVEL and FADE are on different curves, and that is the whole point. They
               used to share one: `easeOut` drove both, and easeOut is at 0.49 by a fifth
               of the way through — so every letter was half transparent after 80ms and
               essentially gone after 150ms, having covered a third of its distance. The
               remaining two thirds happened invisibly. Measured on one letter: opacity
               0.92 -> 0.19 in 150ms. Twenty letters blinking out like that does not read
               as bubbles rising, it reads as the text disappearing, which is exactly what
               Daniel reported.

               So the lift keeps easeOut — a bubble leaves fast and then coasts — and the
               fade is cubed raw progress, which holds the letter at 87% opacity halfway
               through its travel and only lets go near the top. Now the rise is the part
               you watch and the fade is how it ends. The distance came down with it
               (1.3-2.2x the letter's own height, from 2.4-4.0x): once the whole journey
               is actually visible, the old travel carried letters up behind the header. */
            /* The stagger is tighter and each letter's own slice is much longer than the
               spread: 0.30 of the exit to hand the letters out, 0.54 for any one of them
               to make the trip. Letters overlap heavily on purpose — a glass of soda has
               many bubbles in the air at once, not a queue of them. */
            const start = (i / Math.max(1, n - 1)) * 0.30 + jitter(i) * 0.16;
            const w = clamp01((q - start) / 0.54);
            /* Smoothstep, not easeOut. easeOut leaves at THREE TIMES its average rate,
               so every letter hopped about 60px in its first 110ms and then crawled —
               measured: lift 0 at 229ms, -63 at 343ms. Because several letters share
               nearly the same start (the jitter spread is wider than the index spacing)
               they hopped together, and the whole sentence read as jumping once before it
               rose. The pop was always in there; it only became visible once the fade
               stopped hiding it. Smoothstep leaves from rest and arrives at rest, which
               is what a bubble detaching actually does. */
            const u = w * w * (3 - 2 * w);
            L.el.style.opacity = String(1 - w * w * w);
            /* And they go a long way: 2.6-4.6 times the letter's own height, which is
               130-225px here, so a letter leaves the top of the frame instead of dimming
               in place. Cutting this to 1.3-2.2x to keep the whole trip inside the frame
               was the mistake — it made the travel visible and then made it too small to
               read as travel. Type passing under the floating header is what every other
               element on this page already does. */
            L.el.style.transform = `translate3d(0, ${(-u * (2.6 + jitter(i + 7) * 2.0) * 100).toFixed(1)}%, 0)`;
          });
        }
      }

      /* The flash stack. A flash's offset is its distance from the current index,
         clamped to one frame either way: outside the frame before its turn, in place on
         its turn, pushed out again after it.

         The first one is the exception, and it is the exception on purpose: it arrives
         from the LEFT, because it is the one that pushes the photograph aside, and a
         push has to come from the side it pushes towards. It is also the only one on a
         clock rather than on the scroll. Every one after it rises from below, because by
         then there is a column for them to rise through — and once flash 1 has landed it
         stops being a special case and gets pushed up like the rest. */
      flashRefs.current.forEach((el, i) => {
        if (!el) return;
        if (i === 0 && t <= 0) {
          /* Still arriving, or arrived and waiting: on X until the stack starts to move
             it, at which point X is 0 anyway and the two agree. */
          el.style.transform = `translate3d(${((enter - 1) * 100).toFixed(2)}%, 0, 0)`;
          el.style.visibility = enter <= 0 ? "hidden" : "";
          return;
        }
        const off = Math.max(-1, Math.min(1, i - t));
        el.style.transform = `translate3d(0, ${(off * 100).toFixed(2)}%, 0)`;
        el.style.visibility = Math.abs(off) >= 1 ? "hidden" : "";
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
    const settle = setTimeout(paint, 400);
    return () => {
      clearTimeout(settle);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      document.documentElement.style.removeProperty("--hdr-l");
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-nova-sky"
         style={{ containerType: "inline-size" }}>

      {/* The photograph. Sized and moved from script rather than with object-fit,
          because the split state needs the image's left edge at a chosen point, not
          just a crop anchor — his offset is larger than the overflow cover leaves. */}
      <img
        ref={photoRef}
        src={asset("ad-photo.jpg")}
        alt="Four hands raising cans of Nola Soda against a summer sky"
        className="absolute left-0 top-0 max-w-none"
        style={{ willChange: "transform" }}
      />

      <S3Headline blockRef={headRef} lineRefs={lineRefs} lettersRef={lettersRef} />

      {/* The flash column. One element per flash, all in the same place, moved by the
          timeline. Each is its own container so the caption can be sized in cqw of the
          panel rather than of the frame. */}
      {FLASHES.map((f, i) => (
        <div
          key={f.key}
          ref={(el) => { flashRefs.current[i] = el; }}
          className="absolute left-0 top-0 h-full"
          style={{ width: `${PANEL_W}%`, background: f.strip,
                   containerType: "inline-size", willChange: "transform",
                   transform: i === 0 ? "translate3d(-100%,0,0)" : "translate3d(0,100%,0)",
                   visibility: "hidden" }}
        >
          <div className="absolute left-0 top-0 w-full"
               style={{ height: `${BLOCK_H}%`, background: f.block }} />

          {/* `artColor` repaints the exported numeral: the SVG becomes a mask and the colour
              is the element's own background, so the shape is untouched. */}
          {f.artColor ? (
            <div
              role="img"
              aria-label={f.alt}
              className="absolute"
              style={{ left: `${f.box.x}%`, top: `${f.box.y}%`,
                       width: `${f.box.w}%`, height: `${f.box.h}%`,
                       background: f.artColor,
                       maskImage: `url(${f.art})`, WebkitMaskImage: `url(${f.art})`,
                       maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
                       maskPosition: "center", WebkitMaskPosition: "center",
                       maskSize: "contain", WebkitMaskSize: "contain" }}
            />
          ) : (
            <img
              src={f.art}
              alt={f.alt}
              className="absolute max-w-none object-contain"
              style={{ left: `${f.box.x}%`, top: `${f.box.y}%`,
                       width: `${f.box.w}%`, height: `${f.box.h}%` }}
            />
          )}

          <div
            /* One line, sentence case, and centred in the bottom rectangle both ways.
               The three used to be two-line arrays each on its own x (50, 50.0678, 47.4932)
               and a fixed top of 85.5%, so no two of them agreed on where the middle was.
               The strip runs from BLOCK_H to the foot of the panel; its centre is the one
               number they all share now.

               Italic on this site means Instrument Serif — every other italic here is — so
               the caption changes face rather than taking a synthetic slant. */
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center
                       font-serif font-normal italic"
            style={{ left: "50%", top: `${CAPTION_Y}%`,
                     color: f.captionColor, fontSize: "6.2000cqw",
                     lineHeight: 0.98, letterSpacing: "0.01em", whiteSpace: "nowrap" }}
          >
            {f.caption}
          </div>
        </div>
      ))}
    </div>
  );
}

export default Section3;
export { S3Headline, S3_STOP_AT, S3_SNAP_AT, S3_TRAVEL_VH, S3_PIN_VH, FLASHES };