import { useRef } from "react";
import { hm, hmBandFit, hmBox } from "./HeroMobile";
import { INSIDE_ROWS } from "./Inside";
import { useInview } from "./Viewport";

/* Nola Soda — "What's inside" on phones.

   Frame 110:351's orange band as revised in 130:67 (461 tall, the list 10 lower): the heading in Instrument
   Serif at 36px, white, then the five-row index between six hairlines — number,
   name in bold caps, and at the right the colour swatch with the amount in italic.
   Rows are 60.55 apart; type is 22.8px, the number 9px tracked.

   Reuses INSIDE_ROWS from Inside.jsx (names, amounts, swatch colours). Only mounted
   below `lg`. Base44 / bundler: add `export default InsideMobile;`. */

function InsideMobile() {
  const rowH = 60.55;
  const ref = useRef(null);
  useInview(ref, 0.3);
  const stagger = (i) => `${120 + i * 90}ms`;
  return (
    <section id="inside" ref={ref} className="text-white" style={{ ...hmBandFit, background: "#2A63CC", paddingTop: hm(48) }}>
      {/* the frame's 461-tall index, centred in the screen */}
      <div style={hmBox(461)}>
      <h2 className="absolute whitespace-nowrap font-serif italic leading-none"
          style={{ left: hm(17), top: hm(40), fontSize: hm(36) }}>
        <span className="rise-mask"><span className="rise-item">What’s inside</span></span>
      </h2>

      {/* The desktop's choreography: each hairline draws in from the left, the row's text
          fades up behind it, the swatch pops last — all staggered down the list. The rules
          are their own elements (not borders) so they can scale. */}
      <ol className="absolute" style={{ left: hm(16), top: hm(109), width: hm(362), height: hm(rowH * INSIDE_ROWS.length) }}>
        {INSIDE_ROWS.map((r, i) => (
          <li key={r.no} className="absolute inset-x-0" style={{ top: hm(rowH * i), height: hm(rowH) }}>
            <div className="in-rule absolute inset-x-0 top-0 bg-white" style={{ height: "1px", transitionDelay: stagger(i) }} />
            <div className="fade-up flex h-full items-center justify-between" style={{ transitionDelay: stagger(i) }}>
              <span className="flex items-center" style={{ gap: hm(21) }}>
                <span className="font-medium" style={{ fontSize: `max(14px, ${hm(8.97)})`, letterSpacing: "0.1em" }}>{r.no}</span>
                <span className="font-bold uppercase leading-none tracking-[-0.039em]" style={{ fontSize: hm(22.8) }}>{r.name}</span>
              </span>
              <span className="flex items-center" style={{ gap: hm(9.8) }}>
                <span className="in-dot rounded-full" style={{ width: hm(11.4), height: hm(11.4), background: r.dot, transitionDelay: `${300 + i * 90}ms` }} />
                <span className="font-serif italic leading-none tracking-[-0.02em]" style={{ fontSize: hm(22.8) }}>{r.amount}</span>
              </span>
            </div>
          </li>
        ))}
        <div className="in-rule absolute inset-x-0 bottom-0 bg-white" style={{ height: "1px", transitionDelay: stagger(INSIDE_ROWS.length) }} />
      </ol>
      </div>
    </section>
  );
}

export default InsideMobile;