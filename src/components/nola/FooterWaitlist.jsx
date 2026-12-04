import { useState } from "react";
import { base44 } from "@/api/base44Client";

/* Nola Soda — the waiting-list signup in the footer (replaces the Find us paragraph,
   2026-09-15). An email field on the sky, the Join the Waitlist pill in yellow under it —
   the header's CTA, on the footer's ground. Shared by the desktop and phone footers;
   the parent sizes the type. */
function FooterWaitlist({ fontSize, gap = 10 }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | busy | done | error

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || state === "busy") return;
    setState("busy");
    try {
      await base44.entities.WaitlistSignup.create({ email: email.trim(), source: "footer" });
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <p className="font-medium tracking-[-0.018em] text-nova-yellow" style={{ fontSize, lineHeight: 1.3 }}>
        You&rsquo;re on the list. We&rsquo;ll be in touch.
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col" style={{ gap }}>
      <label htmlFor="waitlist-email" className="sr-only">Email address</label>
      <input id="waitlist-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
             placeholder="Your email" autoComplete="email"
             className="w-full rounded-full border border-nova-sky bg-transparent px-4 font-medium tracking-[-0.018em] text-nova-sky placeholder:text-nova-sky/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-nova-yellow"
             style={{ fontSize, height: "2.8em" }} />
      <button type="submit" disabled={state === "busy"}
              className="w-full rounded-full bg-nova-yellow font-medium tracking-[-0.03em] text-nova-ink transition-colors duration-200 hover:bg-white disabled:opacity-70"
              style={{ fontSize, height: "2.8em" }}>
        {state === "busy" ? "Joining…" : "Join the Waitlist"}
      </button>
      {state === "error" && (
        <p className="text-nova-yellow" style={{ fontSize: "14px" }}>Something went wrong, please try again.</p>
      )}
    </form>
  );
}

export default FooterWaitlist;