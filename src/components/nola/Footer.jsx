import { useRef } from "react";
import { Link } from "react-router-dom";
import { LEGAL_PATHS } from "./legalContent";
import NolaLogo from "./NolaLogo";
import FooterWaitlist from "./FooterWaitlist";
import { useLg, useInview } from "./Viewport";

/* Nola Soda — Footer

   Daniel's frame 86:2 ("Footer — A · Big sky", after his edits): the flash green ground,
   four link columns in yellow-over-sky, the legal line bottom-right, and the wordmark
   in sky at 696 of the frame's 1920. Geometry is his 1920x910 frame as shares of the
   width (cqw), the same rule as Section3, Inside and the CTA before it — the footer is a
   fixed composition, so its height scales with the width too (910/1920 = 47.396cqw).
   Below lg the columns stack two-up and the wordmark runs the full width.

   The green is the frame's #054B05 — the value inside flash-5g.svg — not the token's
   #024B00; see the palette note at the top of Section3.jsx.

   The section also owns the `find-us` anchor the header points at.
   Base44 / bundler: add `export default Footer;` at the end of the file. */

/* NO GEOMETRY GOES THROUGH TAILWIND HERE. Every cqw number is an inline style, applied
   only when the `lg` media query matches (see useLg). Locally Tailwind runs in the
   browser and generates whatever arbitrary class it meets in the DOM, so classes built
   from these numbers worked; in Base44's build some of them came out and some did not —
   the footer arrived with no height and a full-width wordmark — and a class that may or
   may not exist is not something a layout can stand on. Inline styles need nothing from
   the build. The Tailwind that remains is stock: absolute, left-8, right-8, text-right.
   `left` is the frame's px / 1920 as cqw; null means the header's own inset (left-8). */
const FOOT_COLS = [
  { head: "Legal",  left: null,         links: ["Terms & Conditions", "Privacy Policy", "Refund Policy"] },
  { head: "Nola",   left: "28.6979cqw", links: ["Why Nola", "What's inside", "People are talking"] },   // 551
  { head: "Follow", left: "56.3542cqw", links: ["Instagram", "TikTok"] },                               // 1082
];
/* Where the Nola column's links go — the page's own section anchors. */
const FOOT_HREFS = {
  "Why Nola": "#why-nola",
  "What's inside": "#inside",
  "People are talking": "#reviews",
  "Reviews": "#reviews",
  /* Social — off-site, so these open in a new tab (see the http check below). */
  Instagram: "https://www.instagram.com/base44.app/?hl=en",
  TikTok: "https://www.instagram.com/base44.app/?hl=en",
};
const isExternal = (href) => /^https?:/.test(href || "");

/* `useLg` (true at Tailwind's `lg`, live) lives in Viewport.jsx since 2026-09-10, shared
   with the page gate and the mobile files. It is a global here, like NolaLogo. */

/* The frame in its own units (px / 1920 → cqw) — except the two OUTER edges. The frame
   had the left column at 53 and the legal line ending at 1844; Daniel wants the footer on
   the header's grid instead, and the header's insets are a fixed 32px at every width
   (`lg:left-[var(--hdr-l,2rem)] lg:right-8`), not a share of it. So everything that
   touches the left edge (Shop, its list, the wordmark) sits at left-8, and everything on
   the right (Find us, the legal line) ends at right-8. The two middle columns keep the
   frame's shares. */
const FT = {
  h: 47.3958,        // 910
  headTop: 3.6458,   // 70
  headSize: 1.1979,  // 23
  linksTop: 7.0833,  // 136
  linkSize: 1.25,    // 24
  linkLead: 1.875,   // 45 / 24
  findW: 25,         // 480 — widened leftward for the waitlist field (2026-09-15)
  legalTop: 43.6458, // 838 — its 20px line ends level with the wordmark's bottom (857)
  legalSize: 0.6771, // 13
  wmTop: 29.0625,    // 558
  wmW: 36.25,        // 696 (height follows the SVG's own ratio 2.326 → 299, bottom at 857)
};
const cq = (v, floor) => `max(${floor}px, ${v}cqw)`;

function Footer() {
  const lg = useLg();
  const at = (v) => (lg ? v : undefined);   // desktop-only inline geometry
  /* Motion (2026-09-10): the four columns fade up in turn, then the wordmark and the legal
     line — the page's own fade-up on the footer's [data-inview]. The reveal sits on the
     column WRAPPERS: the lists inside carry their own translateY(-20px), and fade-up's
     transform would replace it. */
  const ref = useRef(null);
  useInview(ref, 0.25);
  const head = "block font-bold uppercase tracking-[0.1017em] text-nova-yellow";
  const link = "block font-medium tracking-[-0.018em] text-nova-sky transition-colors duration-200 hover:text-nova-yellow";
  return (
    <footer id="find-us" ref={ref} className="relative z-30 text-nova-sky"
            style={{ background: "#054B05", containerType: "inline-size" }}>
      <div className="relative px-4 pb-10 pt-16 sm:px-6 lg:p-0" style={{ height: at(`${FT.h}cqw`) }}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:block">
          {FOOT_COLS.map((c, k) => (
            <div key={c.head} className={"fade-up lg:absolute lg:top-0" + (c.left === null ? " lg:left-8" : "")}
                 style={{ left: c.left === null ? undefined : at(c.left), transitionDelay: `${k * 90}ms` }}>
              <p className={head}
                 style={{ fontSize: cq(FT.headSize, 14), lineHeight: "20px", marginTop: `${FT.headTop}cqw` }}>
                {c.head}
              </p>
              <ul style={{ marginTop: `${FT.linksTop - FT.headTop}cqw`, transform: "translateY(-20px)" }}>
                {c.links.map((l) => (
                  <li key={l}>
                    {LEGAL_PATHS[l] ? (
                      <Link to={LEGAL_PATHS[l]} className={link}
                            style={{ fontSize: cq(FT.linkSize, 16), lineHeight: FT.linkLead }}>
                        {l}
                      </Link>
                    ) : (
                      <a href={FOOT_HREFS[l] || "#"} className={link}
                         target={isExternal(FOOT_HREFS[l]) ? "_blank" : undefined}
                         rel={isExternal(FOOT_HREFS[l]) ? "noopener noreferrer" : undefined}
                         style={{ fontSize: cq(FT.linkSize, 16), lineHeight: FT.linkLead }}>
                        {l}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="fade-up lg:absolute lg:right-8 lg:top-0" style={{ width: at(`${FT.findW}cqw`), transitionDelay: "270ms" }}>
            <p className={head}
               style={{ fontSize: cq(FT.headSize, 14), lineHeight: "20px", marginTop: `${FT.headTop}cqw` }}>
              Join the waitlist
            </p>
            <p className="font-medium tracking-[-0.018em] text-nova-sky"
               style={{ fontSize: cq(0.7813, 14), lineHeight: 1.4, marginTop: `${FT.headTop * 0.15}cqw` }}>
              Subscribe for a free sample &amp; early launch access.
            </p>
            {/* 2026-09-15: the Find us paragraph gave way to the waiting-list signup. */}
            <div style={{ marginTop: `${FT.linksTop - FT.headTop}cqw`, transform: "translateY(-20px)" }}>
              <FooterWaitlist fontSize={cq(0.8333, 15)} gap={6} />
            </div>
          </div>
        </div>

        {/* The wordmark, in sky, at the frame's 696px. Its height follows the SVG's own
            ratio (2.326), which puts its bottom at 857 — the legal line's bottom edge. */}
        <NolaLogo className="fade-up mt-16 block w-full text-nova-sky lg:absolute lg:mt-0 lg:left-8"
                  style={{ top: at(`${FT.wmTop}cqw`), width: at(`${FT.wmW}cqw`), transitionDelay: "380ms" }} />

        {/* 2026-09-10 (frame 135:2): the line starts under the Find us column at 1552, not
            flush right — so it shares the column's left edge, width 336 like the column. */}
        {/* One line on desktop: the 14px floor (accessibility) is wider than the frame's 13px,
            so the 336 column wrapped it in two. It still ends on the header's right inset. */}
        <p className="fade-up mt-10 font-medium tracking-[-0.01em] text-nova-sky lg:absolute lg:mt-0 lg:right-8 lg:whitespace-nowrap lg:text-right"
           style={{ fontSize: cq(FT.legalSize, 14), lineHeight: "20px", top: at(`${FT.legalTop}cqw`), transitionDelay: "500ms" }}>
          © 2026 Nola Soda&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;Made with Base44
        </p>
      </div>
    </footer>
  );
}

export default Footer;
export { FOOT_COLS, FOOT_HREFS, isExternal };