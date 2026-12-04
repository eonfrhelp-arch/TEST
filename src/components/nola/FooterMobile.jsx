import { useRef } from "react";
import { Link } from "react-router-dom";
import { LEGAL_PATHS } from "./legalContent";
import { hm } from "./HeroMobile";
import { FOOT_COLS, FOOT_HREFS, isExternal } from "./Footer";
import FooterWaitlist from "./FooterWaitlist";
import NolaLogo from "./NolaLogo";
import { useInview } from "./Viewport";

/* Nola Soda — the footer on phones.

   Frame 110:351, the ink band (3122–3486, 364 tall): three link columns on one row
   (Legal, Follow, Nola — the frame's order; Legal replaced Shop on 2026-09-10), the Find us paragraph below at the left
   with the wordmark beside it, then a hairline and the legal line. Heads 10.6px
   yellow caps tracked, links 11px sky on 20.7 leading, copy 12px on 15.5.

   Motion: the three columns fade up in turn, then Find us, then the wordmark; the
   hairline draws in from the left and the legal line fades up last — the page's own
   classes on the footer's [data-inview].

   Reuses FOOT_COLS from Footer.jsx (Legal, Follow) and NolaLogo. Owns the `find-us` anchor. Only
   mounted below `lg`. Base44 / bundler: add `export default FooterMobile;`. */

/* The frame's columns: Legal and Follow carry the desktop lists; Nola is the frame's own
   three links — "People are talking" and "Press" do not fit a 393 screen at x 308. */
const FM_COLS = [
{ head: "Legal", x: 22, links: null },
{ head: "Follow", x: 178, links: null },
{ head: "Nola", x: 280, links: ["Why Nola", "What's inside", "Reviews"] }];


function FooterMobile() {
  const col = (head) => FOOT_COLS.find((c) => c.head === head);
  const ref = useRef(null);
  useInview(ref, 0.2);
  return (
    <footer id="find-us" ref={ref} className="relative overflow-hidden text-nova-sky"
    style={{ containerType: "inline-size", "--m": "calc(100cqw / 393)", height: hm(364), background: "#024B00" }}>
      {FM_COLS.map(({ head, x, links }, k) =>
      <div key={head} className="fade-up absolute" style={{ left: hm(x), top: hm(28), transitionDelay: `${k * 90}ms` }}>
          <p className="whitespace-nowrap font-bold uppercase leading-none text-nova-yellow"
        style={{ fontSize: `max(14px, ${hm(10.6)})`, letterSpacing: "0.1em" }}>
            {head}
          </p>
          <ul className="font-medium tracking-[-0.018em]" style={{ marginTop: hm(20), fontSize: `max(14px, ${hm(11.06)})`, lineHeight: hm(20.74) }}>
            {(links || col(head).links).map((l) =>
          <li key={l}>{LEGAL_PATHS[l] ?
            <Link to={LEGAL_PATHS[l]} className="whitespace-nowrap">{l}</Link> :
            <a href={FOOT_HREFS[l] || "#"} className="whitespace-nowrap"
               target={isExternal(FOOT_HREFS[l]) ? "_blank" : undefined}
               rel={isExternal(FOOT_HREFS[l]) ? "noopener noreferrer" : undefined}>{l}</a>}</li>
          )}
          </ul>
        </div>
      )}

      {/* 2026-09-15: the Find us paragraph gave way to the waiting-list signup. */}
      {/* On tablets (index.css) the block is anchored from the bottom instead, so its foot
          sits on the wordmark's bottom edge (207 + 171.8/2.326 ≈ 281 → 83 from the floor). */}
      <div data-fm-wait className="fade-up absolute" style={{ left: hm(22), top: hm(152), width: hm(200), transitionDelay: "300ms" }}>
        <p className="whitespace-nowrap font-bold uppercase leading-none text-nova-yellow"
        style={{ fontSize: `max(14px, ${hm(10.6)})`, letterSpacing: "0.1em" }}>
          Join the waitlist
        </p>
        <p className="font-medium tracking-[-0.018em] text-nova-sky"
           style={{ fontSize: "14px", lineHeight: 1.35, marginTop: hm(4) }}>
          Subscribe for a free sample &amp; early <span className="nola-wait-br">launch access.</span>
        </p>
        <div style={{ marginTop: hm(16) }}>
          <FooterWaitlist fontSize="14px" gap={5} />
        </div>
      </div>

      {/* Phones (2026-09-15): the wordmark came down from 171.8 to 130 so the signup has room. Its
          bottom edge stays at 281 (130 / 2.326 ≈ 56 tall → top 225). Tablets keep the frame's size (index.css). */}
      {/* Phones (2026-09-15): the wordmark sits on the yellow button's bottom edge. The block's foot
          is hm(174) + 14px head + hm(16) + 39.2 field + 8 gap + 39.2 button, and the wordmark is
          hm(130)/2.326 = hm(55.89) tall — so its top is that foot minus its own height.
          Tablets keep the frame's own placement (index.css). */}
      <NolaLogo className="fade-up nola-fm-logo absolute block text-nova-sky"
                style={{ left: hm(258), top: `calc(${hm(152 + 20 - 48.15)} + 135px)`, width: hm(112), transitionDelay: "400ms" }} />

      
      <p className="fade-up absolute flex justify-between font-medium tracking-[-0.01em]"
      style={{ left: hm(22), top: hm(330), width: hm(351), fontSize: `max(14px, ${hm(12)})`, lineHeight: hm(20), transitionDelay: "560ms" }}>
        <span>© 2026 Nola Soda</span>
        <span>Made with Base44</span>
      </p>
    </footer>);

}

export default FooterMobile;