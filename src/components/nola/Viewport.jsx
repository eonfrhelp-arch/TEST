import { useEffect, useState } from "react";

/* Nola Soda — the one breakpoint.

   The page has two trees: the desktop composition (everything that existed before
   2026-09-10) and the mobile page built from Daniel's frame 110:351. `Viewport` mounts
   ONE of them, decided by the same `lg` media query Tailwind uses (1024px), so the
   desktop DOM is byte-for-byte what it was and the mobile tree never runs the desktop's
   scroll machinery (TravelCan, SiteSteps, ZoomBridge, the Reviews conveyor). The state
   is initialised from matchMedia, so the first paint is already the right tree — no
   flash of the wrong layout, no double image loads.

   `useLg` used to live in Footer.jsx; it moved here so Footer and the mobile files share
   one copy. Nothing else about it changed.

   Base44 / bundler: add `export default Viewport; export { useLg, useInview };` at the end. */
function useLg() {
  const q = "(min-width: 1024px)";
  const [lg, setLg] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = (e) => setLg(e.matches);
    m.addEventListener("change", on);
    setLg(m.matches);
    return () => m.removeEventListener("change", on);
  }, []);
  return lg;
}

function Viewport({ lg, mobile }) {
  return useLg() ? lg : mobile;
}

/* Marks `ref`'s element [data-inview="true"] once it shows `threshold` of itself, and
   leaves it marked — the page's reveal classes (rise-item, fade-up, fade-in, in-rule,
   in-dot in index.html) all key off that attribute on an ancestor. The desktop sections
   each carry their own copy of this observer; the phone sections share this one. */
function useInview(ref, threshold = 0.2) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { el.dataset.inview = "true"; io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, []);
}

export default Viewport;
export { useLg, useInview };
