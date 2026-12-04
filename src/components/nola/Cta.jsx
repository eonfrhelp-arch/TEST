import { useRef } from "react";
import { useInview } from "./Viewport";
import { asset } from "./assets";

/* Nola Soda — the closing CTA, between the reviews and the footer.

   Daniel's frame 116:1528 ("CTA — A · Can wall", 1920×1200): the can-wall photograph
   full-bleed — sky, the yellow shelf, three cans on white tiles — and, since Daniel's
   copy pass of 2026-09-10, "Taste the new drop / before it sells out." in the frame's two
   voices, a line of body copy and one filled pill, CLAIM MY 15% OFF, centred under it.
   (The frame 116:1528 itself still reads TWELVE CANS / Your mix with two pills.)

   The photograph covers the whole section. The type and the buttons live on a stage
   that is the frame scaled by ONE unit — `min(100cqw/1920, 100cqh/1200)` — and centred,
   the same rule as the hero: at 16:10 it is the frame; at 16:9 the stage is 90% and
   nothing can collide; on an ultrawide the photo runs on and the type stays sized to
   the height. The photo is the frame's export at 1920 wide as JPEG (assets/cta-wall.jpg,
   ~300KB), not the 2MB PNG.

   Motion (the page's own classes, on the section's [data-inview] from useInview): the
   caps line rises out of its mask, the italic after it, then the body and the pill fade up.

   Owns the `shop` anchor the hero's and header's waitlist links point at, which
   until now resolved to nothing. Desktop only (Viewport mounts CtaMobile below lg).
   Base44 / bundler: add `export default Cta;` at the end of the file. */

/* px of the 1920×1200 frame → the unit */
const cu = (px) => `calc(${px} * var(--c))`;

function Cta() {
  const pill = "inline-flex items-center justify-center whitespace-nowrap rounded-full font-bold uppercase transition-colors duration-200";
  const ref = useRef(null);
  useInview(ref, 0.3);
  return (
    <section id="shop" ref={ref} className="relative z-30 overflow-hidden text-nova-ink"
    style={{ containerType: "size", height: "100dvh", background: "#F6DA0E" }}>
      <img src={asset("cta-wall.jpg")} alt="" width={1920} height={1160}
      className="absolute inset-0 block h-full w-full max-w-none object-cover object-center" />

      {/* the stage: the frame, scaled by the unit, centred */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ "--c": "min(100cqw / 1920, 100cqh / 1200)", width: cu(1920), height: cu(1200) }}>
        {/* Daniel's copy of 2026-09-10 on the frame's stage: the headline keeps the frame's
             two voices — caps, then the italic — at 130 / 170 so the longer line still clears
             the stage; one line of body copy under it; ONE pill, centred under the copy in
             the sky; body right under the italic and the pill 20 under that, the whole block 30
             higher than the first cut (Daniel, by eye). Clears the cans' tops (~705). */}
        <h2 className="absolute inset-x-0 text-center">
          <span className="block font-bold uppercase leading-[0.931] tracking-[-0.0466em]"
          style={{ position: "absolute", left: 0, right: 0, top: cu(192), fontSize: cu(130) }}>
            <span className="rise-mask"><span className="rise-item">Taste the new drop</span></span>
          </span>
          <span className="block font-serif italic leading-[0.877] tracking-[-0.0414em]"
          style={{ position: "absolute", left: 0, right: 0, top: cu(322), fontSize: cu(170) }}>
            <span className="rise-mask"><span className="rise-item" style={{ transitionDelay: "110ms" }}>before it sells out.</span></span>
          </span>
        </h2>
        <p className="fade-up absolute inset-x-0 text-center font-medium tracking-[-0.018em] text-sm"
        style={{ top: cu(475), fontSize: cu(26), lineHeight: 1.3, transitionDelay: "320ms" }}>
          Sign up today to secure 15% off your first pack
        </p>

        <div className="fade-up absolute inset-x-0 flex items-center justify-center"
        style={{ top: cu(542), height: cu(57.15), transitionDelay: "440ms" }}>
          <a href="#find-us" className={pill + " bg-nova-ink text-white hover:bg-white hover:text-nova-ink"}
          style={{ height: "100%", paddingLeft: cu(36.74), paddingRight: cu(36.74), fontSize: `max(14px, ${cu(16.33)})`, letterSpacing: "0.1em" }}>
            Claim my 15% off
          </a>
        </div>
      </div>
    </section>);

}

export default Cta;