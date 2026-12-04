import { useRef } from "react";
import { hm, hmBand, hmBox } from "./HeroMobile";
import { useInview } from "./Viewport";
import { asset } from "./assets";

/* Nola Soda — the closing CTA on phones.

   Daniel's frame 116:1569 ("CTA — A · Can wall_ mobile", 393×634): the can-wall photo
   in its portrait crop and, since the copy pass of 2026-09-10, "Taste the new drop /
   before it sells out." with a line of body copy and one pill, all above the cans (the
   frame 116:1569 itself still reads TWELVE CANS / Your mix with two pills). The photo is drawn the way the frame
   draws it — 472 wide (120% of the screen), 40px off the left edge, bottom-aligned — so
   the cans and the tiles land where they do in the frame. JPEG at 880 wide
   (assets/cta-wall-m.jpg, ~150KB), not the frame's 1.5MB PNG.

   Owns the `shop` anchor on phones. Only mounted below `lg`.
   Base44 / bundler: add `export default CtaMobile;`. */
function CtaMobile() {
  const pill = "inline-flex items-center justify-center whitespace-nowrap rounded-full font-bold uppercase";
  const ref = useRef(null);
  useInview(ref, 0.25);
  return (
    /* Ink green, not white: the copy sits on the photo's pale sky and clouds, where white
       measures under 3:1. The same ink the desktop CTA uses on the same photograph. */
    <section id="shop" ref={ref} className="text-nova-ink" style={{ ...hmBand, background: "#FF5926" }}>
      {/* 131:25: the photo 570 wide from x -89, 1097 tall. Full-bleed in cqw and anchored
          to the band's FOOT (its bottom was 6 under the frame's), so the cans and the
          tiles always sit on the bottom edge and the sky runs up behind the copy however
          tall the screen is. */}
      {/* Geometry in PERCENT of the band and the height from the file's own aspect — not
          container units and not a Tailwind class: on Base44's tablet build the photo came
          out at its natural size, centred, with the ground showing either side, which is
          what a dropped declaration looks like (2026-09-14). Nothing here can be dropped. */}
      {/* phones (<640): the portrait crop the frame draws */}
      <img src="https://media.base44.com/images/public/6aa05de73547a8765d4f033a/fd1ca2acc_ad-photo-mobile.jpg" alt="" width={614} height={1024}
           className="absolute block sm:hidden"
           style={{ left: 0, top: 0, width: "100%", height: "100%", maxWidth: "none",
                    objectFit: "cover", objectPosition: "center bottom" }} />
      {/* tablets (>=640): the three-can wall, full width, standing on the band's foot */}
      <img src="https://media.base44.com/images/public/6aa05de73547a8765d4f033a/8310976b2_ad-photo-tablet.jpg" alt=""
           width={768} height={1024} className="absolute hidden sm:block"
           style={{ left: 0, bottom: 0, width: "100%", height: "auto", maxWidth: "none" }} />

      <div style={hmBox(850)}>

      {/* 131:25 after Daniel's second pass: the headline block lower (caps at 92, the italic
          at 182), the body two lines on a 189 measure at 336, the pill at 393 — the copy
          now runs down into the sky just above the cans. */}
      <h2 className="absolute inset-x-0 text-center">
        <span className="absolute inset-x-0 block font-bold uppercase leading-[0.9] tracking-[-0.045em]"
              style={{ top: hm(92), fontSize: hm(44) }}>
          <span className="rise-mask"><span className="rise-item">Taste the</span></span><br />
          <span className="rise-mask"><span className="rise-item" style={{ transitionDelay: "80ms" }}>new drop</span></span>
        </span>
        <span className="absolute inset-x-0 block whitespace-nowrap font-serif italic leading-[0.848] tracking-[-0.04em]"
              style={{ top: hm(182), fontSize: hm(44) }}>
          <span className="rise-mask"><span className="rise-item" style={{ transitionDelay: "160ms" }}>before it sells out.</span></span>
        </span>
      </h2>
      {/* Centred by its left edge: fade-up owns the transform, so a translate class here
          would be replaced by it — that is what pushed the copy off centre. */}
      <p className="fade-up absolute text-center font-medium tracking-[-0.018em]"
         style={{ left: hm((393 - 300) / 2), top: hm(330), width: hm(300), fontSize: `max(14px, ${hm(14.5)})`, lineHeight: 1.35, transitionDelay: "320ms" }}>
        Sign up today to secure 15% off your first pack
      </p>

      <div className="fade-up absolute inset-x-0 flex items-center justify-center" style={{ top: hm(393), height: hm(45.08), transitionDelay: "440ms" }}>
        <a href="#shop" className={pill + " bg-nova-ink text-white"}
           style={{ height: "100%", paddingLeft: hm(28.98), paddingRight: hm(28.98), fontSize: `max(14px, ${hm(12.88)})`, letterSpacing: "0.1em" }}>
          Claim my 15% off
        </a>
      </div>
      </div>
    </section>
  );
}

export default CtaMobile;