import { useEffect, useRef } from "react";

/* Nola Soda — the transition behind every anchor link.

   A nav click used to scroll the page to the section. On this page that is the wrong
   instrument: everything between the hero and the footer is scroll-driven — the cans'
   flight, the eleven bubbles, the headline leaving letter by letter, the flashes — so a
   scroll that covers ten screens in two seconds plays all of it as a smear, and however
   the curve is shaped, its tail reads as the page hesitating just before it lands.

   So the page does not travel. A curtain in the TARGET section's own ground colour rises
   from the foot of the screen and covers it; under the curtain the page cuts to the
   section's state (through SiteSteps on desktop, so the step machine is already on the
   right stop; straight to the section's top on phones); then the curtain lifts, and
   because it is the same colour as the ground it reveals, it reads as the section itself
   arriving — its own reveal motion (the rising headline, the fading rows) plays as the
   curtain clears it. One gesture, one continuous image, no travel.

   The click handler lives here (document-level, so the phone menu, the hero pills and the
   footer links all go through it). The boot script in index.html keeps a plain
   lenis.scrollTo as the fallback for when this is not mounted. Reduced motion: the cut,
   without the curtain. Base44 / bundler: add `export default Curtain;`. */

/* What each destination stands on — the curtain wears it, so the lift is seamless. */
const CURTAIN_GROUND = {
  top:        "#2A63CC",   // the hero's orange
  flavors:    "#A3CFF7",   // the sky the cards sit on
  "why-nola": "#FF5926",   // the photo's blue
  inside:     "#2A63CC",
  reviews:    "#EFBAF5",
  shop:       "#FF5926",
  "find-us":  "#054B05",
};
const CURTAIN_COVER_MS = 520;
const CURTAIN_LIFT_MS = 640;
const CURTAIN_EASE = "cubic-bezier(0.77, 0, 0.18, 1)";

/* The cut itself, under the curtain. Desktop: SiteSteps lands on the section's STATE.
   Phones (or before SiteSteps is up): the section's own top, through Lenis if it runs. */
function curtainJump(id) {
  const steps = window.__siteSteps;
  if (steps && steps.jumpTo(id)) return true;
  const el = id === "top" ? null : document.getElementById(id);
  if (id !== "top" && !el) return false;
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const y = id === "top" ? 0
          : Math.min(max, Math.max(0, el.getBoundingClientRect().top + window.scrollY - (wide ? 96 : 0)));
  if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
  return true;
}

function Curtain() {
  const layer = useRef(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let running = false;
    let timer = 0;

    const go = (id) => {
      if (running) return true;                       // one transition at a time
      if (id !== "top" && !document.getElementById(id)) return false;
      if (still) return curtainJump(id);
      running = true;
      el.style.background = CURTAIN_GROUND[id] || "#054B05";
      /* 1. cover: from below the screen to over it */
      el.style.transition = "none";
      el.style.transform = "translateY(100%)";
      el.style.visibility = "visible";
      void el.offsetHeight;                           // commit the start position
      el.style.transition = `transform ${CURTAIN_COVER_MS}ms ${CURTAIN_EASE}`;
      el.style.transform = "translateY(0)";
      clearTimeout(timer);
      timer = setTimeout(() => {
        /* 2. the cut, with the screen fully covered; a frame for the page to paint it */
        curtainJump(id);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          /* 3. lift: up and away, in the ground's own colour */
          el.style.transition = `transform ${CURTAIN_LIFT_MS}ms ${CURTAIN_EASE}`;
          el.style.transform = "translateY(-100%)";
          timer = setTimeout(() => {
            el.style.transition = "none";
            el.style.visibility = "hidden";
            el.style.transform = "translateY(100%)";
            running = false;
          }, CURTAIN_LIFT_MS + 40);
        }));
      }, CURTAIN_COVER_MS + 30);
      return true;
    };

    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      if (go(id)) e.preventDefault();
    };
    /* Capture, so this runs before the boot script's fallback (which only fires for what
       this leaves alone). */
    document.addEventListener("click", onClick, true);
    window.__nolaNav = go;
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
      if (window.__nolaNav === go) delete window.__nolaNav;
    };
  }, []);

  return (
    <div ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]"
         style={{ transform: "translateY(100%)", visibility: "hidden", willChange: "transform" }} />
  );
}

export default Curtain;