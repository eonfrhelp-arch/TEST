import { asset } from "./assets";

/* Nola Soda — The summer lineup (direction A, "vending machine")
   Three bays in one row, one per can, each a solid brand colour on the ink field.
   Corners are rounded to match the rest of the site — the concept artboard used hard
   90-degree corners and 6px gutters, which read as a different site next to the
   header's pills.

   All three cards ship with an EMPTY can slot: the cans travel down from the hero on
   scroll and land here — see TravelCan.jsx. Each slot holds an invisible anchor box
   (`data-travel-to`) that the travelling can reads its resting rect from, sized to the
   can's own aspect so the artwork lands without a jump. Below lg there is no hero can
   to travel, so the card draws its own.
   Base44 / bundler: add `export default Flavors;` at the end of the file. */

/* Card colours are sampled from the cans themselves, not assigned by taste: citrus runs
   yellow into green, tropical mango into orange, berry pink into yellow. Berry used to
   be sky blue, which no berry is. Citrus takes the green half of its can because the
   All three are light, so one ink-on-colour text rule serves every card. The button is
   the section's own sky, which is why it carries a 1.5px ink border: sky against pink
   measures 1.01:1 and against yellow 1.17:1, so with a plain fill the button had no
   visible edge on two of the three cards — the label read fine and the shape did not
   exist. The border is the house weight, the same one the header's chips use. */
const FLAVORS = [
  {
    name: "Citrus Bloom",
    line: ["Sharp grapefruit up front,", "a soft floral landing"],
    tag: "New",
    src: asset("can-citrus-bloom.png"),
    w: 309, h: 861,
    bg: "#F6DA0E",
  },
  {
    name: "Tropical Punch",
    line: ["Mango and guava,", "with a long sunny finish"],
    tag: "Fan-voted",
    src: asset("can-tropical-punch.png"),
    w: 310, h: 860,
    bg: "#FF5926",
    // deep green on the orange panel — 4.6:1, clears AA
    fg: "#013300",
  },
  {
    name: "Berry Breeze",
    line: ["Cold berries with", "a clean, light fizz"],
    tag: "New",
    src: asset("can-berry-breeze.png"),
    w: 305, h: 860,
    bg: "#EFBAF5",
  },
];

function ArrowRight({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
         strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function Flavors() {
  return (
    <section
      id="flavors"
      className="relative z-10 flex min-h-[100dvh] flex-col rounded-t-[32px] bg-nova-sky
                 text-nova-ink sm:rounded-t-[44px] lg:h-[100dvh]"
    >
      {/* No max-width cap: the cards run to the header's own edges (inset-x-8), the
          same rule the hero's bottom row follows. A 1440 cap left a 240px band of sky
          down each side of a 1920 window and made the whole section look small. */}
      {/* The top inset only. The bottom stays where it is on purpose: the cans are
          anchored to the BOTTOM of each card (everything under them — gap, line, gap,
          button, padding — adds up from there), so moving the bottom edge would drag
          them back up the 16px they were just lowered. Trimming the top lifts the
          headline and the cards and leaves the cans alone. */}
      <div className="mx-auto flex w-full flex-1 flex-col px-4 pb-12 pt-20 sm:px-6
                      lg:px-8 lg:pb-10 lg:pt-28">
        <h2 className="max-w-[16ch] font-serif text-[clamp(2.75rem,7vw,7.5rem)] font-normal
                       italic leading-[0.92] tracking-[-0.03em]">
          The summer lineup
        </h2>

        {/* flex-1 rather than a content-height row: the section is exactly one viewport
            tall above lg, so the cards take whatever is left and grow with the window.
            Sized to content they left 380px of sky at the top of a 1200px screen. */}
        <div className="mt-12 grid min-h-0 flex-1 gap-4 md:grid-cols-3 lg:mt-10 lg:gap-7">
          {FLAVORS.map((f, i) => (
            <article
              key={f.name}
              className="flex h-full min-h-0 flex-col p-5 text-nova-ink
                         sm:p-6 lg:p-8 lg:pb-[21.6px]"
              /* No radius: his frame (32:2) is a hard-cornered card. Sized as a container so
                 the can and the gaps under it can be shares of the card's own height — see
                 below. */
              style={{ background: f.bg, color: f.fg, containerType: "size" }}
            >
              {/* The name reads top-left, where the bay number used to sit. The bay
                  number is gone rather than moved: it was the only thing in that slot,
                  and a second label beside a name this size crowds the corner. */}
              {/* Name only. The tag pill that used to sit opposite it is gone — with the
                  bay label already removed, the corner reads better with one thing in it. */}
              <h3 className="whitespace-nowrap text-[clamp(1.125rem,2.3vw,3rem)]
                             leading-[1] tracking-[-0.035em]">
                <span className="font-bold uppercase">{f.name.split(" ")[0]} </span>
                <span className="font-serif font-normal italic tracking-[-0.02em]">
                  {f.name.split(" ").slice(1).join(" ")}
                </span>
              </h3>

              {/* the bay itself — flat colour, no box around the can. Extra card
                  height is absorbed here, above the can, so every button stays level. */}
              {/* Stage height is keyed to the viewport, not a fixed 282px: at 1200px
                  tall the old can filled a quarter of the card and the rest of the
                  section was sky. */}
              <div className="relative mt-5 min-h-[296px] flex-1 lg:mt-7">
                <div
                  data-travel-to={i}
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-1/2
                             h-[clamp(282px,44vh,560px)] -translate-x-1/2 lg:h-[min(62.56cqh,100%)]"
                  style={{ aspectRatio: `${f.w} / ${f.h}` }}
                />
                <img
                  src={f.src}
                  alt={`Nola Soda ${f.name}`}
                  width={f.w}
                  height={f.h}
                  className="nova-bob absolute bottom-0 left-1/2 h-[clamp(282px,44vh,560px)]
                             w-auto -translate-x-1/2 object-contain lg:hidden lg:h-[min(62.56cqh,100%)]"
                />
              </div>

              {/* This gap is the only slack under the can, so it is also the only way to
                  move the can DOWN: everything below it (gap, line, gap, button, padding)
                  adds up to the card's bottom, and the can is anchored to the top of that
                  stack. Trimming 16px here drops the can 16px, which it needed — at 900px
                  tall the can reached to within 7px of the card's top edge. */}
              {/* lg:mt-[34px] rather than mt-7: this gap is the only slack under the can,
                  so widening it by six pixels is what lifts the can by six. */}
              {/* Daniel's frame (32:2, 1920 wide): can bottom to copy 57px, copy centred at
                  24px on two reserved lines, 28.8px to the button, button 45px tall running
                  14px PAST the card's padding on both sides, 21.6px to the card's bottom.
                  Everything under the can is his stack, so the can lands where his does. */}
              {/* Everything under the can is a SHARE of the card's height (cqh), the way it is
                  a share of the frame's 844px CONTENT box (cqh measures the content box, not the
                  padding box): 57 → 6.754%, 28.8 → 3.412%, and the can itself 528 → 62.56%.
                  The card's own padding stays in px — a container's units on the container
                  itself resolve against its PARENT, and 2.559cqh there came out as 30.7px. In fixed pixels the stack held its 205px at every
                  window height, so on a shorter screen it ate a bigger share of a shorter card
                  and pushed the can up towards the name — "lower the cans", twice. As shares,
                  the can sits at the frame's 18.3% from the top at any height, and shrinks with
                  the card instead of climbing it. */}
              <div className="mt-8 text-center lg:mt-[6.754cqh]">
                {/* This line and the button label are meant to read as ONE size, and the
                    numbers are deliberately NOT equal. They were both 17px and still
                    looked like two different sizes, because the button is bold, all caps
                    and tracked out — set at the same px, caps read larger than sentence
                    case. The spread is the correction, not a mistake.

                    19px would match even better and is what this wanted, but the longest
                    line ("Sharp grapefruit up front...") needs 379px at 19 and the card
                    gives it 376 at a 1440 window. It wrapped, and a second line pushed
                    that one card's can 26px above the other two. 18 fits with room. */}
                {/* Two lines are RESERVED whether or not the second one is used, and that
                    is what keeps the three cans level. The can hangs off the bottom of
                    each card — gap, line, gap, button, padding all stack up from there —
                    so a card whose line wraps pushes its own can 25px above the others.
                    Below about a 1385px window the longest line wraps and the shortest
                    does not, which is exactly the state Daniel photographed: two cans at
                    one height and the third lower. Reserving the space costs those 25px
                    on wide screens, where nothing wraps, and buys a row that is level at
                    every width. Shortening the longest line would buy back the 25px —
                    that is a copy decision, not a layout one.

                    The reserve is also what makes 19px possible at all. At 18px the
                    longest line wrapped below a 1385px window and the shortest did not,
                    and the size could not go up without making that worse; with two
                    lines held open for every card, wrapping costs nothing. */}
                {/* 24px at 1920 is 1.25vw; the tracking and leading are the frame's own
                    ratios (-0.342/24, 26.6/24). Two lines stay reserved — see above. */}
                {/* Two lines, broken where his frame breaks them (32:5 is two text lines,
                    not one wrapping paragraph). Left to wrap on its own the copy fitted on one
                    line at most widths, and the second, reserved line sat empty above the
                    button — which is the card Daniel photographed against the frame. */}
                <p className="text-[16px] font-medium leading-[1.108] tracking-[-0.01425em]
                              lg:text-[clamp(17px,1.25vw,24px)]">
                  {f.line[0]}<br />{f.line[1]}
                </p>

                {/* The hover, in three moves that share one clock (500ms, the page's
                    expo-out): an ink fill wipes in from the left under the label, the
                    label rolls up and its sky twin rolls in from below, and the arrow
                    nudges right. The pill itself never moves — the old lift is gone, so
                    the three cards' bottoms stay level while you sweep across them. */}
                <a
                  href="#shop"
                  className="group relative isolate mt-2.5 flex items-center justify-between gap-3
                             overflow-hidden rounded-full border-[1.5px] border-nova-ink bg-nova-sky
                             px-5 py-2.5 text-[14px] font-bold
                             lg:-mx-3.5 lg:mt-[3.412cqh] lg:h-[45px] lg:px-7 lg:py-0 lg:text-[16px]
                             text-nova-ink
                             uppercase tracking-[0.1em]
                             active:scale-[0.985]
                             focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-nova-ink focus-visible:ring-offset-2"
                >
                  <span aria-hidden="true"
                        className="absolute inset-0 -z-10 origin-left scale-x-0 bg-nova-ink
                                   transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
                                   group-hover:scale-x-100" />
                  <span className="relative block overflow-hidden leading-[1.5]">
                    <span className="block transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
                                     group-hover:-translate-y-full">
                      Reserve My Pack
                    </span>
                    <span aria-hidden="true"
                          className="absolute left-0 top-full block text-nova-sky transition-transform
                                     duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-full">
                      Reserve My Pack
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 transition-[transform,color] duration-500
                                         ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1
                                         group-hover:text-nova-sky lg:h-[18px] lg:w-[18px]" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Flavors;
export { FLAVORS, ArrowRight };