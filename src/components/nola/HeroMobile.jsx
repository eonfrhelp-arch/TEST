import { useRef } from "react";
import { CANS, PAIR_TH, PAIR_LA } from "./Hero";
import { useInview } from "./Viewport";

/* Nola Soda — the hero on phones.

   Daniel's frame 110:351 ("iPhone 16 - 3") as revised in 130:9, the first 846px: THREE centred under the
   header, the three cans as a fan — the middle one upright and in front, the two
   behind it leaning out by ±11.6°, the whole fan inside the screen — then the italic
   `new` over FLAVOURS, and the two pills on one row.

   Every number is the frame's, in px of a 393-wide screen, written as a share of the
   section's own width (cqw), so the composition scales with the phone: at 430 it is
   the frame ×1.094 and the section is 932 tall — the Pro Max viewport exactly.

   Only mounted below `lg` (see Viewport.jsx); the desktop hero is untouched. Reuses
   the desktop's CANS (paths, alts, aspects), the kern pairs PAIR_TH / PAIR_LA and the
   Buttons component, all globals from Hero.jsx, which loads first.

   Motion (the desktop hero's, in the same classes): THREE rises out of its mask, the
   cans fade up in turn and then drift on nova-bob, `new` and FLAVOURS rise, the pills
   fade up last — all on the section's [data-inview], set by useInview.
   Base44 / bundler: add `export default HeroMobile;`. */

/* THE PHONE UNIT (2026-09-14). Daniel's frames are 393×852 — an iPhone with no browser
   chrome. A real phone browser is shorter (Safari with its bar: ~390×664), and a band
   sized by width alone ran taller than the screen, with its heading under the logo. So
   every band is now ONE screen tall (100dvh) and its composition is the frame scaled by
   one unit, `--m = min(100cqw/393, 100cqh/852)`: on a 393×852 phone it is the frame to
   the pixel; on a shorter screen the whole composition shrinks to fit the height and
   sits centred, the ground filling the rest — the same rule as the desktop hero and CTA.
   `hm(px)` is a frame px in that unit. `hmBand` is the section (a size container that
   centres its child), `hmBox(h)` the frame-sized box the absolute children live in.
   Full-bleed photographs stay in cqw (they cover the band, they do not scale with it). */
const HM_W = 393,HM_H = 852;
const HM_UNIT = `min(100cqw / ${HM_W}, 100cqh / ${HM_H})`;
const hm = (px) => `calc(${px} * var(--m))`;
const hmBand = { position: "relative", height: "100dvh", containerType: "size", "--m": HM_UNIT,
  display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" };
const hmBox = (h) => ({ position: "relative", width: hm(HM_W), height: hm(h), flex: "none" });
/* 2026-09-14: a band that is only as tall as its own composition, for the two index-like
   sections (what's inside, the reviews) that were each holding a full screen with half of
   it empty. The unit comes from the WIDTH alone — there is no 100cqh to read when the
   height is what the content decides — so the composition scales with the phone's width
   and the band ends where the box does. */
const hmBandFit = { position: "relative", containerType: "inline-size", "--m": `calc(100cqw / ${HM_W})`,
  display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" };

/* The three cans as the frame DRAWS them (112:1273), not as its image boxes are sized —
   those boxes are crops of a wider lineup photo, so their edges say nothing about the
   can inside. Measured off the frame's render at 393: the middle can 142 wide from
   x 125 to 267, top 202, bottom 580; the side cans about 350 tall, leaning ±11.6°, the
   left one's outer edge at x 28 and the right one's at 370, both bottoming out at ~640,
   just above `new`. So the fan sits INSIDE the screen with ~25px either side; the first
   build ran the side cans off both edges. Widths come from each PNG's aspect. */
/* 2026-09-10, Daniel's pass on the as-built frame (130:9): the whole fan 40 higher,
   the middle can 5.6 to the right, THREE up to 79, new / FLAVOURS / pills up 40, the
   band 846 tall. */
const HM_CANS = [
{ i: 0, cx: 119.0, cy: 410, h: 350, rot: -11.63, z: 10 },
{ i: 1, cx: 202.1, cy: 351, h: 378, rot: 0, z: 30 },
{ i: 2, cx: 280.0, cy: 413, h: 350, rot: 11.58, z: 20 }];


function HeroMobile() {
  const ref = useRef(null);
  useInview(ref, 0.15);
  return (
    <section id="top" ref={ref} className="text-white" style={{ ...hmBand, background: "#2A63CC" }}>
      <h1 className="sr-only">Three new flavours, same two grams of sugar</h1>
      <div style={hmBox(846)}>

      {/* THREE — 55.58px, tracking -0.054em, centred */}
      <div aria-hidden="true" className="absolute -translate-x-1/2 whitespace-nowrap font-normal not-italic leading-[0.95] tracking-[-0.054em]"
        style={{ left: hm(196.5), top: hm(79), fontSize: hm(55.58) }}>
        <span className="rise-mask"><span className="rise-item"><span className={PAIR_TH}>T</span>HREE</span></span>
      </div>

      {/* the fan */}
      {HM_CANS.map((c, k) => {
          const can = CANS[c.i];
          const w = c.h * can.w0 / can.h0;
          return (
            <div key={can.src} className="absolute"
            style={{ left: hm(c.cx - w / 2), top: hm(c.cy - c.h / 2), width: hm(w), height: hm(c.h),
              transform: `rotate(${c.rot}deg)`, zIndex: c.z }}>
            {/* three layers, as on desktop: the tilt above, the reveal here, the drift inside */}
            <div className="fade-up h-full w-full" style={{ transitionDelay: `${240 + k * 70}ms` }}>
              <div className="nova-bob h-full w-full"
                style={{ "--bob-rot": can.bobRot, "--bob-lift": can.bobLift, "--bob-dur": can.bobDur, "--bob-delay": can.bobDelay }}>
                <img src={can.src} alt={can.alt} width={can.w0} height={can.h0}
                  className="block h-full w-full max-w-none" />
              </div>
            </div>
          </div>);

        })}

      {/* new — Instrument Serif italic, 85.5px, lowercase, tracking -0.074em */}
      <div aria-hidden="true" className="absolute z-40 -translate-x-1/2 whitespace-nowrap font-serif italic lowercase leading-[0.6128] tracking-[-0.0744em]"
        style={{ left: hm(193), top: hm(591), fontSize: hm(85.53) }}>
        <span className="rise-mask"><span className="rise-item my-4" style={{ transitionDelay: "90ms" }}>new</span></span>
      </div>

      {/* FLAVOURS — same face as THREE, tracking -0.067em */}
      <div aria-hidden="true" className="absolute z-40 -translate-x-1/2 whitespace-nowrap font-normal not-italic leading-[0.95] tracking-[-0.06735em]"
        style={{ left: hm(193.5), top: hm(655), fontSize: hm(55.58) }}>
        <span className="rise-mask"><span className="rise-item my-3" style={{ transitionDelay: "180ms" }}>F<span className={PAIR_LA}>L</span>AVOURS</span></span>
      </div>

      {/* the two pills — 46 tall, 13px bold, 10px apart, from 21 to 372 */}
      <div className="fade-up absolute z-40 flex items-center mb-1 mt-2"
        style={{ left: hm(21), top: hm(741), width: hm(351), height: hm(45.9), gap: hm(9.84), transitionDelay: "480ms" }}>
        <a href="#shop"
          className="inline-flex h-full items-center justify-center whitespace-nowrap rounded-full bg-nova-pink font-bold tracking-[-0.03em] text-nova-ink"
          style={{ width: hm(181), fontSize: `max(14px, ${hm(13.12)})` }}>
          Get Early Access
        </a>
        <a href="#flavors"
          className="inline-flex h-full items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-white/70 font-bold tracking-[-0.03em] text-white"
          style={{ width: hm(170), fontSize: `max(14px, ${hm(13.12)})` }}>
          Find Your Flavor
        </a>
      </div>
      </div>
    </section>);

}

export default HeroMobile;
export { hm, hmBand, hmBandFit, hmBox };