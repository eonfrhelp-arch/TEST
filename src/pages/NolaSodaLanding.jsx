import { useEffect } from "react";
import Viewport from "@/components/nola/Viewport";
import Curtain from "@/components/nola/Curtain";
import MobilePage from "@/components/nola/MobilePage";
import Header from "@/components/nola/Header";
import TravelCan from "@/components/nola/TravelCan";
import SiteSteps from "@/components/nola/SiteSteps";
import Hero from "@/components/nola/Hero";
import Flavors from "@/components/nola/Flavors";
import ZoomBridge from "@/components/nola/ZoomBridge";
import Section3 from "@/components/nola/Section3";
import Inside from "@/components/nola/Inside";
import Reviews from "@/components/nola/Reviews";
import Cta from "@/components/nola/Cta";
import Footer from "@/components/nola/Footer";

/* Page shell.

   Two trees, one breakpoint: `Viewport` mounts the desktop composition at `lg` and up
   and MobilePage below it (see Viewport.jsx). The desktop tree is exactly what it was.

   Desktop: sections are stacked as cards: each one is sticky, so the next scrolls up
   over it and covers it while it stays put. Pure CSS — no scroll library involved. */
function NolaSodaLanding() {
  /* Lenis owns the scroll. SiteSteps (one gesture = one state) steers it through
     `window.__lenis`, so this has to run and has to publish that global; without Lenis
     the page still works, on native scrolling, and SiteSteps simply stays out of it.
     Prefer `npm i lenis@1.1.14` and `import Lenis from "lenis"` if Base44 lets you add a
     dependency — the dynamic CDN import below is the no-install fallback. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.style.scrollBehavior = "smooth";
      return;
    }
    let raf = 0, lenis = null;
    /* Anchor links are the Curtain's (Curtain.jsx). This is the fallback for what it leaves. */
    const onClick = (e) => {
      if (e.defaultPrevented) return;
      const a = e.target.closest('a[href^="#"]');
      if (!a || !lenis) return;
      const id = a.getAttribute("href").slice(1);
      const target = id === "top" ? 0 : document.getElementById(id);
      if (target === 0 || target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: id === "top" ? 0 : -96, force: true });
      }
    };
    import("https://cdn.jsdelivr.net/npm/lenis@1.1.14/+esm").then((m) => {
      lenis = new m.default({ duration: 1.05, smoothWheel: true });
      window.__lenis = lenis;
      const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      document.addEventListener("click", onClick);
    }).catch(() => { document.documentElement.style.scrollBehavior = "smooth"; });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      if (lenis) lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return (
    <>
    {/* The curtain behind every anchor link, on both trees (Curtain.jsx). */}
    <Curtain />
    <Viewport mobile={<MobilePage />} lg={
    <>
      <Header />
      <TravelCan />
      {/* The whole page advances one state per gesture. It steers Lenis rather than
          animating the scroll itself; see the header of SiteSteps.jsx. */}
      <SiteSteps />
      <main>
        <div className="sticky top-0">
          <Hero />
        </div>

        {/* The flavours section is pinned for the length of the reveal, so the cards
            are fully in frame and completely still while the aperture opens on them.
            The spacer below is that hold; ZoomBridge reads it to drive the aperture. */}
        <div id="flavors-hold" className="relative z-10 bg-nova-sky">
          <div className="sticky top-0">
            <Flavors />
          </div>
          <div aria-hidden="true" className="h-[150vh]" />
        </div>

        {/* The zoom out of the middle card's logo hands over to the ad photo, and the
            Why content lands on it. ZoomBridge owns the section shell and the anchor id. */}
        <ZoomBridge>
          <Section3 />
        </ZoomBridge>

        {/* What's inside — Daniel's index frame (28:19). */}
        <Inside />

        {/* The reviews conveyor. Owns the `reviews` anchor the header has always pointed
            at, which until now resolved to nothing. */}
        <Reviews />

        {/* The closing CTA — Daniel's can wall (116:1528). Owns the `shop` anchor. */}
        <Cta />

        <Footer />
      </main>
    </>
    } />
    </>
  );
}

export default NolaSodaLanding;