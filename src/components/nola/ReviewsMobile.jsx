import { useEffect, useRef } from "react";
import { hm, hmBandFit, hmBox } from "./HeroMobile";
import { RV_REVIEWS, RV_PALETTE } from "./Reviews";
import { useInview } from "./Viewport";

/* Nola Soda — "People are talking" on phones.

   Frame 115:1438 ("reviews", 393×559): the heading in Instrument Serif at 36px, ink,
   and a carousel of 236×315 cards. The current card sits centred at y 124 (131:2); a neighbour
   peeks in 15px away on EACH side, 63px lower. No arrows, no dots: the reader drags.
   Every body is set in curly quotes, the full stop after the closing quote, as the
   frame writes it.

   THE MOTION (Daniel, 2026-09-10): the cards ride a giant wheel. Picture the rail as the
   rim of a circle so large that only its crown is on screen — the current card stands
   at the top, its neighbours hang a little lower on either side and lean OUT, and as the
   reader drags, every card travels along that rim, dipping and tilting continuously. It
   is not a step at settle-time; it is written from the scroll position on every frame:
   a card `d` slots from the centre is at angle d×RV_WHEEL_DEG, dropped by
   R·(1 − cos θ) and rotated by θ. R is chosen so a card exactly one slot out sits the
   frame's own 63px lower — the frame is the wheel at rest.

   Both sides always have a neighbour, including at the start, so the rail LOOPS: the
   five reviews are laid three times over and the rail opens on the middle set; when a
   settle lands in the first or last set the rail jumps a full set toward the middle,
   instantly, which the eye cannot see because every set is identical.

   A card is the desktop's: the panel, a bar top and bottom in the palette's second
   colour, the flavour label centred in the top bar, the body in caps at 16.5px on 0.98
   leading, and name / city / stars in the bottom bar. Native scroll-snap, centred.

   Reuses RV_REVIEWS and RV_PALETTE from Reviews.jsx. Only mounted below `lg`.
   Base44 / bundler: add `export default ReviewsMobile;`. */

const RV_WHEEL_DEG = 9;   // the tilt of a card one slot out — how big the wheel feels

function ReviewsMobile() {
  const W = 235.6, H = 315.1, GAP = 15.4, DROP = 63;
  const N = RV_REVIEWS.length;
  const SETS = 3;
  const rail = useRef(null);
  const sec = useRef(null);
  const box = useRef(null);
  const cardEls = useRef([]);
  useInview(sec, 0.25);
  /* pitch in frame px, and the wheel's radius such that d = 1 drops exactly DROP */
  const PITCH = W + GAP;
  const RADIUS = DROP / (1 - Math.cos(RV_WHEEL_DEG * Math.PI / 180));

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* one slot in real px: the pitch is in frame units, and the box is 393 of them wide */
    const stride = () => (box.current ? box.current.getBoundingClientRect().width * PITCH / 393 : 0);

    /* The wheel, from the scroll position. Distances are in slots (frame px / PITCH) so the
       maths is the frame's at every phone width; the result is written back in cqw. */
    let queued = false;
    const paint = () => {
      queued = false;
      const s = stride();
      if (!s) return;
      const centre = el.scrollLeft / s;                    // which slot is under the middle, fractional
      cardEls.current.forEach((node, k) => {
        if (!node) return;
        const d = k - centre;
        if (Math.abs(d) > 2.5) { node.style.transform = `translateY(${(DROP * 3 / 393 * 100).toFixed(3)}cqw)`; return; }
        const th = still ? 0 : d * RV_WHEEL_DEG;
        const drop = still ? (Math.round(Math.abs(d)) ? DROP : 0) : RADIUS * (1 - Math.cos(th * Math.PI / 180));
        node.style.transform = `translateY(${(drop / 393 * 100).toFixed(3)}cqw) rotate(${th.toFixed(2)}deg)`;
      });
    };
    const request = () => { if (queued) return; queued = true; requestAnimationFrame(paint); };

    /* open on the middle set */
    el.scrollTo({ left: N * stride(), behavior: "auto" });
    paint();

    /* the loop: when a settle lands in the first or last set, jump a whole set toward the
       middle — the sets are identical, so the wheel does not move */
    let t = 0;
    const onScroll = () => {
      request();
      clearTimeout(t);
      t = setTimeout(() => {
        let i = Math.round(el.scrollLeft / stride());
        if (i < N) { i += N; el.scrollTo({ left: i * stride(), behavior: "auto" }); }
        else if (i >= 2 * N) { i -= N; el.scrollTo({ left: i * stride(), behavior: "auto" }); }
        request();
      }, 120);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", request);

    /* The wheel turns by itself, slowly, and a finger on it stops it (Daniel, 2026-09-14):
       ~16 frame px a second, written straight onto scrollLeft. Snap is off while it creeps
       — mandatory snap would drag it back to the nearest card every frame — and comes back
       the moment a finger takes over, so a drag still settles on a card. The set-wrap is
       done here rather than on the scroll-idle timer, which never fires while it runs. */
    const SPEED = 16;            // frame px per second
    let last = 0, hold = 0, raf = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (hold > now) return;
      el.style.scrollSnapType = "none";
      const s = stride();
      if (!s) return;
      /* backwards — the wheel turns the other way (Daniel, 2026-09-14) */
      let x = el.scrollLeft - dt * SPEED * s / PITCH;
      if (x <= 0) x += N * s;
      el.scrollLeft = x;
    };
    const pause = () => { hold = performance.now() + 1400; last = 0; el.style.scrollSnapType = ""; };
    if (!still) {
      el.addEventListener("pointerdown", pause);
      el.addEventListener("touchstart", pause, { passive: true });
      el.addEventListener("wheel", pause, { passive: true });
      raf = requestAnimationFrame(tick);
    }

    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("wheel", pause);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", request);
    };
  }, []);

  const quoted = (body) => `\u201C${body.replace(/\.$/, "")}\u201D.`;
  const cards = Array.from({ length: SETS * N }, (_, k) => ({ r: RV_REVIEWS[k % N], p: RV_PALETTE[k % N], k }));

  return (
    <section id="reviews" ref={sec} style={{ ...hmBandFit, background: "#EFBAF5", paddingTop: hm(56), paddingBottom: hm(28) }}>
      {/* the frame's 559-tall band, centred in the screen */}
      <div ref={box} style={hmBox(559)}>
      <h2 className="absolute whitespace-nowrap font-serif italic leading-none"
          style={{ left: hm(19), top: hm(34), fontSize: hm(36), color: "#054B05" }}>
        <span className="rise-mask"><span className="rise-item">People are talking</span></span>
      </h2>

      {/* the rail runs to the band's foot so a card mid-dip is clipped by the band's edge
          and nowhere else (the rail itself never scrolls vertically: .nola-rail) */}
      <div ref={rail} className="nola-rail nola-rail-center fade-in absolute"
           style={{ left: "50%", transform: "translateX(-50%)", width: "100cqw",
                    top: hm(124), height: hm(559 - 124), gap: hm(GAP), transitionDelay: "200ms",
                    paddingLeft: `calc((100cqw - ${hm(W)}) / 2)`, paddingRight: `calc((100cqw - ${hm(W)}) / 2)` }}>
        {cards.map(({ r, p, k }) => (
          <article key={k} ref={(n) => { cardEls.current[k] = n; }} className="relative shrink-0 will-change-transform"
                   style={{ width: hm(W), height: hm(H), background: p.panel,
                            transform: `translateY(${hm(k === N ? 0 : DROP)})` }}>
            <div className="absolute inset-x-0 top-0 flex items-center justify-center"
                 style={{ height: hm(19.5), background: p.bar }}>
              <span className="whitespace-nowrap font-bold leading-none" style={{ fontSize: `max(14px, ${hm(12.67)})`, color: p.meta }}>
                <span className="uppercase tracking-[-0.038em]">{r.flavorCaps}</span>
                <span> </span>
                <span className="font-serif italic font-normal">{r.flavorItalic}</span>
              </span>
            </div>

            <p className="absolute text-center uppercase leading-[0.98]"
               style={{ left: 0, right: 0, top: hm(207), paddingLeft: hm(6), paddingRight: hm(6), fontSize: hm(16.5), letterSpacing: "0.01em", color: p.body }}>
              {quoted(r.body)}
            </p>

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between"
                 style={{ height: hm(18.8), background: p.bar, paddingLeft: hm(6), paddingRight: hm(6) }}>
              <span className="whitespace-nowrap font-serif italic leading-none" style={{ fontSize: `max(14px, ${hm(12.67)})`, color: p.meta, letterSpacing: "0.01em" }}>
                {r.name}&nbsp;&nbsp;{r.where}
              </span>
              <span className="whitespace-nowrap font-bold leading-none" style={{ fontSize: `max(14px, ${hm(12.67)})`, color: p.meta }}>
                {"\u2605".repeat(r.stars)}{"\u2606".repeat(5 - r.stars)}
              </span>
            </div>

            {/* The stroke, as on desktop: its own element, painted LAST. It was an inset
                box-shadow before, and a shadow paints under the children — the two bars run
                the full width at the top and bottom, so on the ink card (pink bars on the
                pink field) the stroke was drawn and then covered exactly where it mattered. */}
            {p.edge && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0"
                   style={{ border: `1px solid ${p.edge}` }} />
            )}
          </article>
        ))}
      </div>
      </div>
    </section>
  );
}

export default ReviewsMobile;