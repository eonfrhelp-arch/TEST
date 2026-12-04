import { useEffect, useRef } from "react";
import { hm, hmBand, hmBox } from "./HeroMobile";
import { FLASHES } from "./Section3";
import { useInview } from "./Viewport";
import { asset } from "./assets";

/* Nola Soda — "Soda That Likes You Back" on phones: the photo and the three flash cards.

   Daniel's revision of the as-built frame (130:43, 2026-09-10) merges what were two
   bands: the portrait photograph of the four cans, the line in Instrument Serif at 56px,
   and the three flash cards — 180×293 now — stacked on top of each other in the sky,
   NO underneath, 40 leaning 8.4° over it, 2g leaning -6.6° on top. The photo is drawn
   at 138.5% of the screen's width from x -76, top-aligned, as the frame draws it.

   THE MOTION, per Daniel: the stack is a scroll story. The band pins while the page
   scrolls one step per card — the stage opens with the photo and the line alone, NO
   rises from below into its place on the first step, 40 on the second, 2g on the third
   — and then the page moves on. Pure CSS
   sticky for the pin, a scroll listener for the rise (a transform per card, from the
   stage's bottom edge up to its slot, easing out, the tilt arriving with it). No Lenis,
   no snap. With prefers-reduced-motion the three sit in place from the start.

   Owns the `why-nola` anchor. The numeral art is the desktop's (assets/flash-*.svg via
   FLASHES, keyed). Only mounted below `lg`. Base44 / bundler: add
   `export default PhotoMobile;`. */

const PM_H = 842; // the frame's band, in frame px — the box the cards live in
const PM_STEP_VH = 0.8; // scroll per card: 0.8 of the SCREEN (the stage is 100dvh since 2026-09-14)
const PM_STEPS = 3; // one per card — the first one rises too (Daniel, 2026-09-10)
const PM_CARDS = [// the frame's cards, centre / tilt / order = depth
/* All three cards wear the desktop cards' colours (Daniel, 2026-09-10), not the frame's:
   NO — ink block, sky strip, yellow numeral, orange caption. */
{ key: "sweeteners", cx: 196.2, cy: 334.7, rot: 0, block: "#024B00", strip: "#A4CFF6", captionColor: "#7A2405",
  art: { x: 21.3, y: 10.73, w: 142.5, h: 216.35 }, caption: ["Fake", "sweeteners"] },
/* 40 — ink block, yellow strip, and the numeral as its own exported artwork.
   It used to be pink with the numeral recoloured through a CSS mask; on iOS the mask
   resolved to nothing and the card arrived empty (2026-09-14). Painting the block ink
   green instead lets the sky-blue numeral through untouched at about 6:1. */
{ key: "calories", cx: 198.7, cy: 340.3, rot: 8.44, block: "#EFBAF5", strip: "#F6DA0E", captionColor: "#024B00",
  art: { x: 11.2, y: 14.2, w: 150.2, h: 213.0 }, caption: ["Calories", "in a can"] },
{ key: "sugar", cx: 186.4, cy: 346.0, rot: -6.58, block: "#F6DA0E", strip: "#EFBAF5", captionColor: "#024B00",
  art: { x: 20.04, y: 13.89, w: 134.9, h: 211.1 }, caption: ["Of", "sugar"] }];

const PM_CARD = { w: 180.37, h: 293.35, block: 240.8, captionTop: 252.9 };

function PhotoMobile() {
  const wrap = useRef(null);
  const stage = useRef(null);
  const box = useRef(null);
  const cards = useRef([]);
  useInview(wrap, 0.1);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !stage.current || !box.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let queued = false;
    /* Measured once per layout, not per frame. Reading clientHeight / offsetTop inside the
       scroll frame forced a layout on every one of them, which is what made the rise stutter
       on a phone (2026-09-14). Geometry only changes on resize, so it is cached here. */
    const geo = { stageH: 0, top: 0, slots: [] };
    const measure = () => {
      if (!stage.current || !box.current || !el) return;
      geo.stageH = stage.current.clientHeight;
      geo.top = el.getBoundingClientRect().top + window.scrollY;
      geo.slots = cards.current.map((n) => (n ? box.current.offsetTop + n.offsetTop : 0));
    };
    const paint = () => {
      queued = false;
      if (!stage.current || !box.current || !el) return;   // a frame queued across unmount
      const stageH = geo.stageH;
      const stepPx = stageH * PM_STEP_VH;
      const p = still ? PM_STEPS : Math.max(0, Math.min(PM_STEPS, (window.scrollY - geo.top) / stepPx));
      PM_CARDS.forEach((c, k) => {
        const node = cards.current[k];
        if (!node) return;
        const t = ease(Math.max(0, Math.min(1, p - k)));
        const rise = (1 - t) * (stageH - geo.slots[k]);
        /* --pm-card-scale: 1 on phones, a touch smaller on tablets (index.css) */
        node.style.transform = `translateY(${rise.toFixed(1)}px) rotate(${(c.rot * t).toFixed(2)}deg) scale(var(--pm-card-scale, 1))`;
      });
    };
    const request = () => {if (queued) return;queued = true;requestAnimationFrame(paint);};
    const relayout = () => {measure();paint();};
    relayout();
    const settle = setTimeout(relayout, 400);   // once the photographs have their size
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", relayout);
    return () => {clearTimeout(settle);window.removeEventListener("scroll", request);window.removeEventListener("resize", relayout);};
  }, []);

  return (
    <section id="why-nola" ref={wrap} className="relative"
    style={{ height: `${100 * (1 + PM_STEP_VH * PM_STEPS)}dvh` }}>
      {/* the stage: one screen, pinned; the photo full-bleed in cqw (138.5% of the screen's
            width from x -76, top-aligned, as the frame draws it — 1048 tall at 393, so it
            covers any phone); the frame-sized box centred with the line and the cards */}
      {/* White, as Daniel wants it — legible because of the scrim below, which darkens the
          top of the sky enough to carry white type (about 5:1) without reading as a panel. */}
      <div ref={stage} className="text-white" style={{ ...hmBand, position: "sticky", top: 0, background: "#FF5926" }}>
        {/* percent of the stage, height from the file's aspect, max-width off inline — see the
              note in CtaMobile: nothing a host build can drop */}
        {/* phones (<640): the original portrait crop, 138.5% of the screen from x -76 */}
        <img src={asset("ad-photo-m.jpg")} alt="Four cans of Nola Soda held up against a blue sky"
        className="absolute block sm:hidden"
        style={{ left: "-19.34%", top: "-9%", width: "138.5%", height: "auto", maxWidth: "none" }} />
        {/* tablets (>=640): the wider four-can frame, full width */}
        <img src="https://media.base44.com/images/public/6aa05de73547a8765d4f033a/ef9006571_ad-photo-tablet.png/v1/fit/w_1536,h_2048,q_82,enc_jpg,quality_auto/ef9006571_ad-photo-tablet.jpg" alt=""
        width={768} height={1024} className="absolute hidden sm:block"
        style={{ left: 0, top: 0, width: "100%", height: "auto", maxWidth: "none" }} />

        {/* The scrim: a soft darkening of the sky behind the heading only, so white type has
            something to sit on. Nothing below the top third is touched. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0"
             style={{ height: "38%",
                      background: "linear-gradient(180deg, rgba(0,20,40,0.52) 0%, rgba(0,20,40,0.34) 55%, rgba(0,20,40,0) 100%)" }} />

        {/* --pm-drop: on phones the stack sits a little lower, clear of the heading; on
              tablets it stays where the frame puts it (reset in index.css) */}
        <div ref={box} data-pm-box style={hmBox(PM_H)}>
        {/* 80, not the frame's 40: clear of the header's logo on the shortest phone */}
        <h2 className="absolute -translate-x-1/2 whitespace-nowrap text-center font-serif italic capitalize tracking-[-0.02em]"
          style={{ left: "50%", top: hm(80), fontSize: hm(56), lineHeight: hm(47) }}>
          <span className="rise-mask"><span className="rise-item">soda that likes</span></span><br />
          <span className="rise-mask"><span className="rise-item" style={{ transitionDelay: "100ms" }}>you back</span></span>
        </h2>

        {PM_CARDS.map((c, k) => {
            const flash = FLASHES.find((f) => f.key === c.key);
            return (
              <div key={c.key} ref={(n) => {cards.current[k] = n;}} className="absolute overflow-hidden will-change-transform"
              style={{ left: hm(c.cx - PM_CARD.w / 2), top: `calc(${hm(c.cy - PM_CARD.h / 2)} + var(--pm-drop, 0px))`, width: hm(PM_CARD.w), height: hm(PM_CARD.h),
                background: c.strip, zIndex: 10 + k }}>
              <div className="absolute inset-x-0 top-0" style={{ height: hm(PM_CARD.block), background: c.block }} />
              {/* Same colours as the desktop card. Where the numeral is recoloured it is drawn
                  as a masked block — with the -webkit- shorthand set explicitly, which is what
                  iOS needs (the long-hand alone resolved to nothing there). */}
              {flash.artColor ? (
                <div role="img" aria-label={flash.alt} className="absolute block"
                  style={{ left: hm(c.art.x), top: hm(c.art.y), width: hm(c.art.w), height: hm(c.art.h),
                    background: flash.artColor,
                    WebkitMask: `url(${flash.art}) center / contain no-repeat`,
                    mask: `url(${flash.art}) center / contain no-repeat` }} />
              ) : (
                <img src={flash.art} alt={flash.alt} className="absolute block max-w-none"
                  style={{ left: hm(c.art.x), top: hm(c.art.y), width: hm(c.art.w), height: hm(c.art.h) }} />
              )}
              <p className="absolute inset-x-0 text-center font-bold uppercase leading-[0.98]"
                style={{ top: hm(PM_CARD.captionTop), fontSize: `max(14px, ${hm(14)})`, letterSpacing: "0.01em", color: c.captionColor }}>
                {c.caption[0]}<br />{c.caption[1]}
              </p>
            </div>);

          })}
        </div>
      </div>
    </section>);

}

export default PhotoMobile;