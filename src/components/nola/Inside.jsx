import { useEffect, useRef } from "react";

/* Nola Soda — Section 4, "What's inside"

   Daniel's frame 28:19 ("C · Index"): the headline on the left, an index of five
   ingredients on hairlines on the right, a colour dot and an amount at the end of each
   row. Geometry is his, as shares of the 1920x1200 frame — horizontal positions and type
   in cqw against the section's width, vertical positions in % of its height — so the
   composition holds at any window, the same way Section3 is built. Below lg the two
   columns simply stack and the same numbers keep scaling the type, with a floor so the
   headline never gets small.

   The dots are drawn as CSS circles rather than the frame's exported SVGs: the frame's
   swatches ARE plain filled ellipses in these hexes (the frame was built from the tokens),
   so the export and the CSS are the same shape to the pixel.

   The orange is the frame's #FE5D34 — the value section three's flashes use, not the
   token's #2A63CC; see the palette note at the top of Section3.jsx.

   Base44 / bundler: add `export default Inside;` at the end of the file. */

const INSIDE_ROWS = [
  { no: "01", name: "Sparkling water",  amount: "The base", dot: "#A3CFF7" },
  { no: "02", name: "Prebiotic fiber",  amount: "5g",       dot: "#EFBAF5" },
  { no: "03", name: "Real fruit juice", amount: "8%",       dot: "#F6DA0E" },
  { no: "04", name: "Botanicals",       amount: "A trace",  dot: "#024B00" },
  { no: "05", name: "Sea salt",         amount: "A pinch",  dot: "#FF5926" },
];

/* The frame in its own units. Rules every 148px from y=250 to 990; a row's text line
   sits 52px under its rule and is 56px tall; the dot is 28px, 24px clear of the amount,
   centred on the line. The number is top-aligned with the name's capitals, not on its
   baseline — 308 against 302 for type a third the size. */
const IN = {
  headX: 6.0417,     // 116 / 1920, cqw
  capsTop: 19.5,     // 234 / 1200, % of height
  capsSize: 8.75,    // 168 / 1920, cqw
  capsLead: 0.869,   // 146 / 168
  italSize: 11.6667, // 224 / 1920, cqw
  italLead: 0.848,   // 190 / 224
  italUp: -0.027,    // the italic's box starts 6px above the caps' box ends: -6 / 224 em
  listL: 48.9583,    // 940 / 1920, cqw
  listR: 8.125,      // (1920 - 1764) / 1920, cqw
  ruleTop: 20.8333,  // 250 / 1200, %
  rowH: 12.3333,     // 148 / 1200, %
  nameOff: 35.135,   // (302 - 250) / 148, % of the row
  noCol: 4.1667,     // (1020 - 940) / 1920, cqw — the number's column
  noSize: 1.1458,    // 22 / 1920
  noDown: 0.3125,    // 6 / 1920 — 308 against 302
  nameSize: 2.9167,  // 56 / 1920
  dot: 1.4583,       // 28 / 1920
  dotGap: 1.25,      // 24 / 1920
};

/* cqw with a floor, so the frame's proportions drive every width and small screens still
   get readable type. */
const cq = (v, floor) => `max(${floor}px, ${v}cqw)`;

/* The entrance, in the order the eye reads the frame: the two headline words rise out of
   a clipped edge (the page's own reveal, from the hero), then the hairlines draw in from
   the left one after another, each row's line fades up under its rule as it lands, and
   the dot pops last. It plays every time the section is entered — the step controller
   brings it in over 560ms, and this is what turns that dock into an arrival — and resets
   once the section has really gone, so a scroll back does not show a half-drawn list. */
const IN_STAGGER = 110;   // ms between rows
const IN_ROW_AT = 260;    // ms after the headline starts before row 1 begins

function Inside() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.intersectionRatio >= 0.5) el.dataset.inview = "true";
        else if (e.intersectionRatio <= 0.02) el.dataset.inview = "false";
      }
    }, { threshold: [0, 0.02, 0.5] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="inside" ref={ref} className="relative z-30 text-white"
             style={{ background: "#2A63CC", containerType: "inline-size" }}>
      <div className="relative min-h-[100dvh] px-4 pb-16 pt-28 sm:px-6 lg:h-[100dvh] lg:p-0">
        <h2 className="lg:absolute" style={{ left: `${IN.headX}cqw`, top: `${IN.capsTop}%` }}>
          {/* One line, all white, in the serif italic at the size of section two's "The
              summer lineup" — the same clamp, leading and tracking — so the page's three
              big serif headings (lineup, what's inside, people are talking) read as one
              voice. Daniel's call, 2026-09-10; before that it was two lines with "inside" in
              yellow, and before that the frame's 168/224 caps-and-italic pairing. At 1920 the
              line ends around x 770, well short of the list at 940. */}
          <span className="rise-mask block whitespace-nowrap font-serif font-normal italic tracking-[-0.03em]"
                style={{ display: "block", fontSize: "clamp(2.75rem, 7vw, 7.5rem)", lineHeight: 0.92,
                         /* the -0.03em tracking closes the italic's word space until the two words
                            read as one; 0.14em of word-spacing puts the gap back. Daniel's eye. */
                         wordSpacing: "0.14em" }}>
            <span className="rise-item">What's inside</span>
          </span>
        </h2>

        {/* The rules are their own elements rather than borders, so they can be drawn in.
            Each row's rule sits on its top edge; the list's last rule closes it. */}
        <ol className="relative mt-12 lg:absolute lg:mt-0"
            style={{ left: `${IN.listL}cqw`, right: `${IN.listR}cqw`,
                     top: `${IN.ruleTop}%`, height: `${IN.rowH * INSIDE_ROWS.length}%` }}>
          {INSIDE_ROWS.map((r, i) => (
            <li key={r.no} className="group relative"
                style={{ height: `${100 / INSIDE_ROWS.length}%` }}>
              <span aria-hidden="true" className="in-rule absolute inset-x-0 top-0 h-[1.5px] bg-white"
                    style={{ transitionDelay: `${IN_ROW_AT + i * IN_STAGGER}ms` }} />
              {/* The row's line. At lg it hangs at the frame's offset under the rule; below
                  lg it simply has padding. On hover the line eases right a touch. */}
              <div className="fade-up flex items-start py-5 lg:absolute lg:inset-x-0 lg:py-0"
                   style={{ top: `${IN.nameOff}%`,
                            transitionDelay: `${IN_ROW_AT + 90 + i * IN_STAGGER}ms` }}>
                <span className="shrink-0 font-medium tracking-[0.1em]"
                      style={{ width: `${IN.noCol}cqw`, minWidth: "2.5rem",
                               fontSize: cq(IN.noSize, 12), lineHeight: 1,
                               paddingTop: `${IN.noDown}cqw` }}>
                  {r.no}
                </span>
                <span className="flex-1 font-bold uppercase tracking-[-0.039em] transition-transform
                                 duration-500 ease-out lg:group-hover:translate-x-[0.25em]"
                      style={{ fontSize: cq(IN.nameSize, 22), lineHeight: 1 }}>
                  {r.name}
                </span>
                <span className="flex shrink-0 items-center" style={{ gap: `${IN.dotGap}cqw` }}>
                  <span aria-hidden="true" className="in-dot block rounded-full"
                        style={{ width: cq(IN.dot, 10), height: cq(IN.dot, 10), background: r.dot,
                                 transitionDelay: `${IN_ROW_AT + 380 + i * IN_STAGGER}ms` }} />
                  <span className="font-serif italic tracking-[-0.0196em]"
                        style={{ fontSize: cq(IN.nameSize, 22), lineHeight: 1 }}>
                    {r.amount}
                  </span>
                </span>
              </div>
            </li>
          ))}
          <li aria-hidden="true" className="absolute inset-x-0 bottom-0">
            <span className="in-rule absolute inset-x-0 bottom-0 h-[1.5px] bg-white"
                  style={{ transitionDelay: `${IN_ROW_AT + INSIDE_ROWS.length * IN_STAGGER}ms` }} />
          </li>
        </ol>
      </div>
    </section>
  );
}

export default Inside;
export { INSIDE_ROWS };