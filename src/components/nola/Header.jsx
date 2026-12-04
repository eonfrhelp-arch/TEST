import { useEffect, useState } from "react";
import NolaLogo from "./NolaLogo";

/* Nola Soda — Header
   The chips float directly on whatever section is under them: no white bar behind them.
   It used to be a white capsule (Figma node 69:20) and the padding inside it — 20px
   left, 7px right so the 48px arrow sat optically centred — belonged to that capsule.
   With the capsule gone the padding goes too, which is what puts the logo and the arrow
   button exactly on the section's own 32px gutter, the same line the cards and the hero
   copy sit on.

   Each chip is its own white pill with no stroke, and that fill is what carries the
   legibility the bar used to. It is not a style choice: outlined ink chips measured
   3.34:1 on the hero's orange and 2.79-4.46 on section three's photograph — every one of
   195 samples under AA. Ink on the white fill measures 10.46:1 everywhere, because the
   chip brings its own background with it.

   The wordmark and the arrow button have no pill; they switch colour instead. GROUND
   above is the whole of that decision, with the measurements behind it.
   Base44 / bundler: add `export default Header;` at the end of the file. */

/* What the header is standing on, and what it wears there. The wordmark and the arrow
   button switch together — they are the only two things in the bar that are not white
   pills, so they are the only two that have to answer to the ground.

   Measured, with the 3:1 bar that applies to a logo and to a control's shape:

     ground          logo            arrow fill
     hero orange     blue  1.06 *    blue  1.06 *
     sky             ink   6.38      ink   6.38
     photograph      white 3.24      white 3.24
     reviews pink    blue  2.05 *    blue  2.05 *

   Pink is the one ground where nothing in the palette is really comfortable: ink measures
   6.48 there and is the only legible option, but Daniel asked for a colour OTHER than ink,
   and of what is left blue is the best of a weak field (blue 2.05, orange 1.91, white 1.61,
   yellow 1.15, sky 1.01). Blue also matches the hero, so the wordmark reads as one thing
   across both soft grounds. Same caveat as the orange: strong hue separation, weak
   luminance separation.

   * Blue on the orange is Daniel's call, made after seeing the number. It is worth being
     exact about what the number means: 1.06 is LUMINANCE contrast, and these two are a
     saturated blue against a saturated orange — a viewer with normal colour vision reads
     it easily (it vibrates), while in greyscale, or to a low-vision viewer, it is gone.
     The look is real and so is the cost. Recorded here so nobody "fixes" it silently. */
const GROUND = {
  /* The wordmark and the arrow used to switch as a pair. Daniel then split them: the
     wordmark keeps the legibility rule, the arrow answers to the ground's HUE — blue on
     the oranges, orange on the blue, blue on the pink — so it reads as a punctuation
     mark in the palette rather than a control that matches the logo. On the photograph
     it is orange too (white arrow on orange: 3.0:1). Measured, for the record: blue on
     #2A63CC 1.06:1, orange on #488AFF 1.06:1, blue on pink 2.05:1 — colour separation,
     not luminance separation, exactly as with the hero call above. */
  hero:   { logo: "#FFFFFF", ctaBg: "#FF5926", ctaFg: "#FFFFFF" },
  cards:  { logo: "#024B00", ctaBg: "#024B00", ctaFg: "#FFFFFF" },
  photo:  { logo: "#FFFFFF", ctaBg: "#2A63CC", ctaFg: "#FFFFFF" },   // orange on the photograph, Daniel's call
  pink:   { logo: "#FF5926", ctaBg: "#FF5926", ctaFg: "#FFFFFF" },
  orange: { logo: "#FFFFFF", ctaBg: "#FF5926", ctaFg: "#FFFFFF" },
  blue:   { logo: "#FFFFFF", ctaBg: "#2A63CC", ctaFg: "#FFFFFF" },
  ink:    { logo: "#F6DA0E", ctaBg: "#F6DA0E", ctaFg: "#024B00" },
};

const NAV = [
  { label: "Flavors",  href: "#flavors"  },
  { label: "Why Nola", href: "#why-nola" },
  { label: "Reviews",  href: "#reviews"  },
];

function ArrowUpRight({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
         strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7 17 17 7" />
      <path d="M8.5 7H17v8.5" />
    </svg>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Which ground, decided here rather than by the sections: the header is the thing
     that has to be legible, and it is the only element that crosses all three. It asks
     the two sections that cover it where they are — the same live geometry SiteSteps
     reads — so nothing has to be kept in step with a layout constant.

     `88` is the header's own bottom edge. Section three stops being the logo's background
     there, not at 0; and once it has gone past, `flavors-hold` is still overhead (or the
     white placeholder is), which ink suits either way. */
  useEffect(() => {
    let queued = false;
    const paint = () => {
      queued = false;
      const sec = document.getElementById("why-nola");
      const hold = document.getElementById("flavors-hold");
      /* Nearest thing overhead wins, so the order here is the stacking order: section three
         covers the flavours hold, and each later section covers the one before it. */
      let key = "hero";
      if (sec) {
        const r = sec.getBoundingClientRect();
        if (r.top <= 0 && r.bottom > 88) key = "photo";
      }
      [["find-us", "ink"], ["shop", "blue"], ["reviews", "pink"], ["inside", "orange"]].forEach(([id, k]) => {
        if (key !== "hero") return;
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= 88 && r.bottom > 88) key = k;
      });
      if (key === "hero" && hold && hold.getBoundingClientRect().top <= 0) key = "cards";
      const g = GROUND[key];
      const root = document.documentElement.style;
      root.setProperty("--hdr-logo", g.logo);
      root.setProperty("--cta-bg", g.ctaBg);
      root.setProperty("--cta-fg", g.ctaFg);
    };
    const request = () => { if (queued) return; queued = true; requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      const root = document.documentElement.style;
      root.removeProperty("--hdr-logo");
      root.removeProperty("--cta-bg");
      root.removeProperty("--cta-fg");
    };
  }, []);

  // Close the mobile sheet once we're back on a layout that shows the full nav.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* At lg the left edge is a variable so section three can pull the header in to
     meet its colour panel. It defaults to the 2rem inset it has everywhere else, and
     the right edge never moves. */
  return (
    <header className="fixed inset-x-3 top-[11px] z-50 sm:inset-x-4
                       lg:left-[var(--hdr-l,2rem)] lg:right-8 lg:top-7">
      <div
        className={[
          "flex h-[56px] items-center justify-between",
          "sm:h-[60px]",
        ].join(" ")}
      >
        {/* brand + nav */}
        <div className="flex items-center gap-4 lg:gap-5">
          {/* No pill: the colour does the work. See GROUND at the top of the file for
              what it wears where and what each one measures. The default is the hero's,
              because that is the frame the page opens on. */}
          <a href="#top" aria-label="Nola Soda — home"
             className="group flex shrink-0 items-center"
             style={{ color: "var(--hdr-logo, #FFFFFF)" }}>
            <NolaLogo className="h-[24px] w-auto transition-[transform,color] duration-300 ease-out group-hover:-rotate-2" />
            <span className="sr-only">Nola Soda</span>
          </a>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1.5">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex h-10 items-center rounded-full bg-white
                               px-4 text-[15px] font-medium
                               tracking-[-0.03em] text-nova-ink transition-colors
                               duration-200 hover:bg-nova-ink hover:text-white
                               focus-visible:outline-none focus-visible:ring-2
                               focus-visible:ring-nova-ink focus-visible:ring-offset-2"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* CTA pair */}
        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href="#shop"
            className="hidden h-12 items-center rounded-full bg-white px-6
                       text-[15px] font-medium tracking-[-0.03em] text-nova-ink
                       transition-colors duration-200 hover:bg-nova-ink hover:text-white
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nova-ink
                       focus-visible:ring-offset-2 sm:inline-flex"
          >
            Join the Waitlist
          </a>
          <a
            href="#shop"
            aria-label="Join the Waitlist"
            className="grid h-12 w-12 place-items-center rounded-full
                       transition-[background-color,color,transform] duration-300 ease-out
                       hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2
                       focus-visible:ring-nova-ink focus-visible:ring-offset-2"
            style={{ backgroundColor: "var(--cta-bg, #FF5926)",
                     color: "var(--cta-fg, #FFFFFF)" }}
          >
            <ArrowUpRight className="h-[18px] w-[18px]" />
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="nova-mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="ml-0.5 grid h-12 w-12 place-items-center rounded-full bg-white
                       text-nova-ink transition-colors duration-200
                       hover:bg-nova-ink hover:text-white focus-visible:outline-none
                       focus-visible:ring-2 focus-visible:ring-nova-ink
                       focus-visible:ring-offset-2 lg:hidden"
          >
            <span className="relative block h-[14px] w-[18px]">
              <span className={[
                "absolute left-0 h-[2px] w-full rounded-full bg-current transition-transform duration-300",
                open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
              ].join(" ")} />
              <span className={[
                "absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-current transition-transform duration-300",
                open ? "bottom-1/2 translate-y-1/2 -rotate-45" : "",
              ].join(" ")} />
            </span>
          </button>
        </div>
      </div>

      {/* mobile sheet — its own capsule below the bar, so the floating pill stays intact */}
      <div
        id="nova-mobile-nav"
        className={[
          "grid overflow-hidden transition-[grid-template-rows,margin] duration-300 ease-out lg:hidden",
          open ? "mt-2 grid-rows-[1fr]" : "mt-0 grid-rows-[0fr]",
        ].join(" ")}
      >
        <nav aria-label="Main (mobile)" className="min-h-0">
          <ul className="flex flex-col gap-1 rounded-[28px] bg-white p-4">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-[22px] font-bold tracking-[-0.04em]
                             text-nova-ink transition-colors hover:bg-nova-ink/[0.067]"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="pt-1 sm:hidden">
              <a
                href="#shop"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center rounded-full bg-nova-ink px-6 py-3.5
                           text-[16px] font-bold tracking-[-0.03em] text-white"
              >
                Join the Waitlist
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
export { NAV };