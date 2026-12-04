import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import NolaLogo from "./NolaLogo";
import HeaderMobile from "./HeaderMobile";

/* Nola Soda — the shared frame for the three legal documents: the ink ground, the
   serif title, and the sections in the page's own voice. */
function LegalPage({ doc }) {
  return (
    <main className="min-h-[100dvh] bg-nova-ink text-nova-sky">
      <HeaderMobile hrefBase="/" />
      <div className="mx-auto w-full max-w-[820px] px-6 pb-24 pt-[76px] sm:px-8">
        {/* Back returns to the footer the link came from, not the top of the page. */}
        <Link to="/#find-us" className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.1em] text-nova-yellow">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <h1 className="mt-10 font-serif italic tracking-[-0.03em] text-white"
            style={{ fontSize: "clamp(2.5rem, 7vw, 4.5rem)", lineHeight: 0.95 }}>
          {doc.title}
        </h1>

        {doc.sections.map((s) => (
          <section key={s.head} className="mt-12">
            <h2 className="text-[14px] font-bold uppercase tracking-[0.1em] text-nova-yellow">{s.head}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-4 text-[16px] font-medium leading-[1.6] tracking-[-0.01em]">{p}</p>
            ))}
          </section>
        ))}

        <NolaLogo className="mt-20 block w-[160px] text-nova-sky/70" />
      </div>
    </main>
  );
}

export default LegalPage;