import { useEffect, useState } from "react";
import NolaLogo from "./NolaLogo";

/* Nola Soda — the header on phones.

   Frame 110:351: no bar, no chips. The wordmark, 16px tall, at the 17px gutter, and a
   three-line menu glyph 18px wide at the right, both on the section's own ground. The
   frame shows the wordmark yellow over the hero and the lines white.

   Colours follow the section under the header, the way the desktop header does
   (Header.jsx): the nearest section whose box straddles the header line wins.

   THE MENU (Daniel's option B, frame 146:6, 2026-09-14) is the whole screen: a white bar
   the height of the header, then five bands of equal height, one link each, in the page's
   own grounds — orange, sky, pink, yellow — and the waitlist on ink. Labels in Instrument
   Serif italic, an arrow at the right. The bands slide in from the left in turn (520ms,
   55ms apart) and back out in reverse; the page behind is locked while it is open. Type
   and insets are in the phone unit (min of width/393 and height/852), so the frame is the
   menu on the frame's phone and everything scales down together on a shorter one.

   Reuses NolaLogo. Only mounted below `lg`.
   Base44 / bundler: add `export default HeaderMobile;`. */

/* logo / lines per section id. `hero` is the fallback. */
const HM_GROUND = {
  hero:           { logo: "#F6DA0E", lines: "#FFFFFF" },
  "flavors-hold": { logo: "#024B00", lines: "#024B00" },
  "why-nola":     { logo: "#FFFFFF", lines: "#FFFFFF" },   // the photo band
  inside:         { logo: "#F6DA0E", lines: "#FFFFFF" },
  reviews:        { logo: "#024B00", lines: "#024B00" },
  shop:           { logo: "#FFFFFF", lines: "#FFFFFF" },
  "find-us":      { logo: "#F6DA0E", lines: "#FFFFFF" },
};
const HM_LINE = 30; // the header's vertical middle, px from the top (bar top 22, 16 tall)

/* the five bands, top to bottom — the frame's colours and labels */
const HM_MENU = [
  { href: "#flavors",  label: "Flavors",           bg: "#2A63CC", fg: "#FFFFFF" },
  { href: "#why-nola", label: "Why nola",          bg: "#A3CFF7", fg: "#024B00" },
  { href: "#reviews",  label: "Reviews",           bg: "#EFBAF5", fg: "#024B00" },
  { href: "#shop",     label: "Join the waitlist", bg: "#024B00", fg: "#F6DA0E", small: true },
];
const HM_MENU_MS = 520, HM_MENU_STAGGER = 55;

/* hrefBase: "" on the landing page (plain anchors), "/" on the legal pages, so a link
   goes home and then to the section. */
function HeaderMobile({ hrefBase = "" }) {
  const [open, setOpen] = useState(false);
  const [ground, setGround] = useState(HM_GROUND.hero);

  useEffect(() => {
    let queued = false;
    const paint = () => {
      queued = false;
      let g = HM_GROUND.hero;
      Object.keys(HM_GROUND).forEach((id) => {
        if (id === "hero") return;
        const el = document.getElementById(id);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= HM_LINE && r.bottom > HM_LINE) g = HM_GROUND[id];
      });
      setGround(g);
    };
    const request = () => { if (queued) return; queued = true; requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [open]);

  /* the overlay stays in the DOM through its exit animation, then hides */
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) { setShown(true); return; }
    const t = setTimeout(() => setShown(false), HM_MENU_MS + HM_MENU.length * 35 + 40);
    return () => clearTimeout(t);
  }, [open]);

  /* the page behind is locked while the menu is open: native touch through the html
     overflow, Lenis (the wheel, on a narrow desktop window) through its own stop */
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    if (window.__lenis) window.__lenis.stop();
    return () => { root.style.overflow = prev; if (window.__lenis) window.__lenis.start(); };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="flex items-center justify-between px-[17px] pt-[22px]">
        <a href={hrefBase ? "/" : "#top"} aria-label="Nola Soda — home" className="flex h-[24px] items-center" style={{ color: open ? "#024B00" : ground.logo }}>
          <NolaLogo className="h-[16px] w-auto" />
        </a>
        <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
                className="flex h-[24px] w-[24px] flex-col items-center justify-center gap-[6.5px]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="block h-[1.5px] w-[18px] transition-transform duration-300"
                  style={{ background: open ? "#024B00" : ground.lines,
                           transform: open
                             ? (i === 1 ? "scaleX(0)" : `translateY(${i === 0 ? 8 : -8}px) rotate(${i === 0 ? 45 : -45}deg)`)
                             : "none" }} />
          ))}
        </button>
      </div>

      {/* the menu: the whole screen, behind the bar (a negative z inside the header's own
          stacking context keeps it under the wordmark and the X but over the page) */}
      <div aria-hidden={!open} className="fixed inset-0 flex flex-col"
           style={{ zIndex: -1, "--m": "min(100vw / 393, 100dvh / 852)",
                    visibility: shown ? "visible" : "hidden", pointerEvents: open ? "auto" : "none", touchAction: "none" }}>
        {/* the bar's ground: white, the header's height */}
        <div className="shrink-0 bg-white"
             style={{ height: "calc(70 * var(--m))", opacity: open ? 1 : 0,
                      transition: `opacity 240ms ease ${open ? 0 : HM_MENU_MS / 2}ms` }} />
        {HM_MENU.map((m, i) => (
          <a key={m.href} href={hrefBase + m.href} onClick={() => setOpen(false)}
             className="relative flex flex-1 items-center justify-between"
             style={{ background: m.bg, color: m.fg,
                      paddingLeft: "calc(20 * var(--m))", paddingRight: "calc(22 * var(--m))",
                      transform: open ? "none" : "translateX(-100%)",
                      transition: `transform ${HM_MENU_MS}ms cubic-bezier(0.77, 0, 0.18, 1) ${open ? i * HM_MENU_STAGGER : (HM_MENU.length - 1 - i) * 35}ms` }}>
            <span className="font-serif italic leading-none"
                  style={{ fontSize: `calc(${m.small ? 34 : 44} * var(--m))`, letterSpacing: "0.02em" }}>
              {m.label}
            </span>
            <span className="font-medium leading-none" style={{ fontSize: "calc(32 * var(--m))" }}>→</span>
          </a>
        ))}
      </div>
    </header>
  );
}

export default HeaderMobile;