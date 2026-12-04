import HeaderMobile from "./HeaderMobile";
import HeroMobile from "./HeroMobile";
import FlavorsMobile from "./FlavorsMobile";
import PhotoMobile from "./PhotoMobile";
import InsideMobile from "./InsideMobile";
import ReviewsMobile from "./ReviewsMobile";
import CtaMobile from "./CtaMobile";
import FooterMobile from "./FooterMobile";

/* Nola Soda — the page on phones.

   Daniel's as-built frame 130:8, top to bottom, seven bands on one natural scroll: hero,
   flavours, the photo with the flash-card stack ("Soda That Likes You Back" — the one
   band that pins while its three cards rise), "What's inside", "People are talking", the
   CTA, footer. No sticky pins,
   no scroll-driven motion, no Lenis steering (SiteSteps is desktop-only by its own
   `wide()` guard; it is not even mounted here).

   `flavors-hold` stays as the flavours' wrapper id because the header's ground logic
   looks for it; on phones it carries nothing else. Base44 / bundler: add
   `export default MobilePage;`. */
function MobilePage() {
  return (
    <>
      <HeaderMobile />
      <main>
        <HeroMobile />
        <div id="flavors-hold"><FlavorsMobile /></div>
        <PhotoMobile />
        <InsideMobile />
        <ReviewsMobile />
        <CtaMobile />
        <FooterMobile />
      </main>
    </>
  );
}

export default MobilePage;
