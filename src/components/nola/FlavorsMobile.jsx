import { useRef } from "react";
import { hm, hmBand, hmBox } from "./HeroMobile";
import { FLAVORS, ArrowRight } from "./Flavors";
import { useInview } from "./Viewport";

/* Nola Soda — the flavours on phones.

   Frame 115:1438 as revised by Daniel on the as-built frame (130:29, 2026-09-10): the
   sky band, "the summer lineup" in Instrument Serif at 36px, and one card centred —
   300×701 now (the 251×587 card scaled by 1.194, every number inside it with it) —
   the flavour's ground, with the name (caps + italic) at the top-left, the can standing
   on its own, the two reserved copy lines under it and a slim RESERVE MY PACK pill at
   the foot. The neighbours peek in 20px at each side; the arrows are gone — the reader
   drags. Native scroll-snap, centred.

   Reuses FLAVORS from Flavors.jsx (loaded before this file). Numbers are the frame's px
   as shares of the section width (hm, from HeroMobile.jsx). Only mounted below `lg`.
   Base44 / bundler: add `export default FlavorsMobile;`. */

function FlavorsMobile() {
  /* K (2026-09-14): the card a touch smaller than the as-built 300×701, so it clears the
     foot of the section with room to breathe. Every number inside the card scales with it. */
  const K = 0.88;
  const sc = (v) => hm(v * K);
  const W = 299.54 * K,H = 701 * K,GAP = 26.6 * K,S = 1.1942 * K; // S: the revised card over the 115:1438 card
  const ref = useRef(null);
  useInview(ref, 0.2);
  return (
    <section id="flavors" ref={ref} className="bg-nova-sky text-nova-ink" style={hmBand}>
      <div style={hmBox(847)}>
      {/* Daniel capitalised the T on the as-built frame (130:30). Rises out of its mask.
                At 80, not the frame's 41: the header's logo sits at 22–38 in real px and the
                heading has to clear it on the shortest phone (2026-09-14). The rail moved down
                with it (105 → 128) and gave up its bottom margin. */}
      <h2 className="absolute whitespace-nowrap font-serif italic leading-none"
        style={{ left: "calc(50% - 50cqw + 17px)", top: hm(80), fontSize: hm(36), color: "#054B05" }}>
        <span className="rise-mask"><span className="rise-item">The summer lineup</span></span>
      </h2>

      {/* the carousel — one card centred, the neighbours peeking. The rail is as wide as
                the SCREEN (cqw), not the box, so the neighbours peek right up to the edges even
                when the composition is narrower than the phone. */}
      {/* 2026-09-14: the rail starts on the logo's left edge instead of centring the card, so
                the first card lines up with the heading and the wordmark above it. */}
      <div className="nola-rail absolute"
        style={{ left: "50%", transform: "translateX(-50%)", width: "100cqw",
          top: hm(172), height: hm(H), gap: hm(GAP),
          paddingLeft: "17px", paddingRight: "17px", scrollPaddingLeft: "17px" }}>
        {FLAVORS.map((f, k) => {
            const [caps, italic] = f.name.split(" ");
            const canH = 337.3 * S,canW = canH * f.w / f.h;
            return (
              <article key={f.name} className="fade-up relative shrink-0"
              style={{ width: hm(W), height: hm(H), background: f.bg, color: f.fg, transitionDelay: `${160 + k * 90}ms` }}>
              <h3 className="absolute whitespace-nowrap leading-none"
                style={{ left: sc(16), top: sc(16), fontSize: hm(18.49 * S) }}>
                <span className="font-bold uppercase tracking-[-0.035em]">{caps} </span>
                <span className="font-serif italic tracking-[-0.02em]">{italic}</span>
              </h3>

              {/* Centred by its LEFT edge, not by a translate class: nova-bob owns this
                        element's transform, and an animated transform replaces the -translate-x-1/2
                        outright — which shoved the cans half a can to the right. */}
              <div className="nova-bob absolute"
                style={{ left: hm((W - canW) / 2), top: sc(95.54), width: hm(canW), height: hm(canH),
                  "--bob-rot": "1.2deg", "--bob-lift": "2%", "--bob-dur": `${6.4 + k * 0.7}s`, "--bob-delay": `${-k * 1.3}s` }}>
                <img src={f.src} alt={`Nola Soda ${f.name}`} width={f.w} height={f.h} className="block h-full w-full max-w-none" />
              </div>

              <p className="absolute inset-x-0 text-center font-medium tracking-[-0.018em]"
                style={{ top: sc(537.4), fontSize: `max(14px, ${hm(16.55 * S)})`, lineHeight: hm(18.81 * S) }}>
                {f.line[0]}<br />{f.line[1]}
              </p>

              <a href="#shop"
                className="absolute flex items-center justify-center whitespace-nowrap rounded-full border border-nova-ink bg-nova-sky font-normal uppercase text-nova-ink"
                style={{ left: sc(23.18), top: sc(630.54), width: sc(253.17), height: sc(40.6),
                  fontSize: `max(14px, ${hm(13.94 * S)})`, letterSpacing: "0.048em" }}>
                Reserve My Pack
              </a>
            </article>);

          })}
      </div>
      </div>
    </section>);

}

export default FlavorsMobile;