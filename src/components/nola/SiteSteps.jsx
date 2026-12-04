import { useEffect } from "react";
import { S3_STOP_AT } from "./Section3";

/* Nola Soda — the whole page, one gesture at a time.

   This is Section3Steps generalised from one section to the entire site. Every scroll
   gesture, arrow press or swipe advances exactly one state and plays its animation
   through to the end. Scrolling hard does not skip anything and does not play three
   things at once — which is the bug this fixes: a hard flick through the hero used to
   blow straight past the flavour cards and open all eleven bubbles at once.

   THE RULE THIS FILE EXISTS TO OBEY, unchanged: Lenis owns the scroll position. The page
   runs Lenis (index.html) with 1.05s of inertia. An earlier attempt at site-wide steps
   added a SECOND animator writing the same number, and two springs pulling one value is
   exactly "stuck, not smooth, jumps when you scroll up". Nothing here animates anything.
   It calls `lenis.stop()` so Lenis moves nothing on its own, and then hands every move to
   `lenis.scrollTo(y, { force: true })`. One animator, one number.

   Base44 / bundler: add `export default SiteSteps;` at the end of the file. */

/* Reading the wheel. See Section3Steps' history: gating on a single event's size was
   dead on a real trackpad, whose swipes begin at 0.5px and ramp. Add the events up in
   normalised pixels instead, and never test one on its own.

   START is what a fresh gesture needs. CONT is what it takes to fire again inside a
   gesture that never went quiet — a decaying momentum tail cannot reach it, but fingers
   that keep moving can. Whatever arrives while a step is actually running is discarded,
   so a hard flick can never stack up three states behind the one it started. */
const SS_GESTURE_GAP = 120;  // ms of quiet that starts a new gesture
/* Dead time after a step LANDS, before a gesture that never stopped can take another one.

   Without it one flick took two states. A real trackpad flick keeps sending momentum for
   two seconds and more; the step it started runs 1000-1600ms, and whatever arrives during
   that is discarded — but the moment it landed the tail was still going and still had 180px
   left in it, so the page moved again on its own. Reproduced exactly: one flick with a
   2.4s decaying tail advanced two states. Shortening every move by 20% made it easier to
   hit, because the tail now outlives more of the steps.

   450ms was chosen against how momentum actually decays: a tail is down to a few percent
   of its peak by then, so it cannot reach CONT, while fingers that are genuinely still
   pushing are unaffected — they simply keep delivering pixels. 2026-09-10: down to 300.
   Daniel felt the flash section as "wait two seconds, then scroll again" — a 1000ms step
   plus 450ms dead time, and a short flick inside that window was thrown away. The tail
   guard (SS_TAIL_RATIO) is what actually stops a momentum tail taking a second state; the
   refractory only has to outlast the fastest part of the decay, and 300 does. */
const SS_REFRACTORY = 300;
/* The refractory alone is not enough against a really hard throw: a tail that starts at
   340px an event and decays over three seconds is still delivering thousands of pixels a
   second when the step lands, and no reasonable dead time outlives it.

   What separates a tail from a hand is that a tail DECAYS and a hand does not. So a gesture
   that has already spent its step may only take another one while it is still pushing at
   more than a third of its own peak. Momentum is far under that by the time a step lands;
   fingers that are genuinely still moving sit at their peak by definition, so continuous
   scrolling is untouched. */
const SS_TAIL_RATIO = 0.35;
/* How far off a stop the page has to be before the controller moves it back by itself.

   It has to be able to: while Lenis is stopped the only thing that can shift the page is a
   scrollbar drag, and with no catch you would be stranded between two states with no way
   out. But at the old 8px it fired on drift far too small to see, and the move it made was
   not — inside section three a catch replays the headline, which is the page appearing to
   jump on its own with nobody touching it. 2% of the viewport is past anything but a real
   drag. */
const SS_RESYNC_VH = 0.02;
const SS_WHEEL_START = 24;   // px into a fresh gesture before it steps
const SS_WHEEL_CONT = 180;   // px more to step again without the gesture ever stopping
const SS_SWIPE_PX = 45;      // finger travel that counts as one step

const ssPx = (e) =>
  e.deltaMode === 1 ? e.deltaY * 16 :
  e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;

/* How long each move takes, in ms, keyed by the state it arrives at. */
/* These are the speed dial for the whole site. Everything the page animates is driven
   off the scroll, so shortening a move here speeds up every animation inside it — the
   hero wipe, the cans' flight, the letters, the flashes — with nothing else to change.

   `reveal` is the exception and is left alone on purpose: the bubbles opening is the one
   piece of timing Daniel wants exactly as it is. The other four came down 20% once, and
   on 2026-09-10 `head` and `flash` came down again (1600 → 1250, 1000 → 700, then 550 on
   Daniel's feel): the flash steps felt like waiting, one card per gesture with a second
   of dead air after each. */
const SS_MS = {
  cards: 1450,    // the hero wipes, the three cans fly down and the cards lock in
  reveal: 2600,   // the eleven bubbles open on the cards and section three docks — HOLD
  head: 1250,     // the headline leaves letter by letter, then flash 1 slides in
  flash: 550,     // one flash swaps for the next
  tail: 560,      // out of the pin into whatever follows
};

/* The bubbles-and-dock move is the one place where scroll distance and screen time are
   not the same thing. The reveal itself finishes 54% of the way through that move; the
   remaining 46% is the flavours section sliding out from behind a full-frame photograph,
   where nothing is visible at all. Spending 46% of the gesture on an invisible slide
   makes it feel like the animation stalled at the end. So the easing gives the visible
   part 82% of the time and covers the rest quickly. The velocity step at the join is
   real and deliberate — there is nothing on screen to see it in. */
const ssRevealEase = (d) => {
  const t0 = 0.82;
  return (t) => (t <= t0 ? (d * t) / t0 : d + ((1 - d) * (t - t0)) / (1 - t0));
};

function SiteSteps() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let stop = () => {};
    let tries = 0;
    const boot = () => {
      if (window.__lenis) { stop = attach(window.__lenis); return; }
      if (++tries > 40) return;
      setTimeout(boot, 50);
    };
    boot();
    return () => stop();

    function attach(lenis) {
      let engaged = false;
      let busy = false;
      let index = 0;
      let guard = 0;
      let resync = 0;
      let acc = 0;
      let lastEvt = 0;
      let settledAt = 0;      // when the last step finished moving
      let spent = false;     // this gesture has already produced a step
      let peak = 0;          // the biggest event in the gesture running right now
      /* A gesture that BEGINS while a step is running, or in the dead time after one, is
         banked here and fires the moment the page is free — one step, in its direction.

         Without this the first gesture after the bubbles was simply lost. The reveal ends
         with ~480ms in which the frame is frozen (the hidden slide behind the aperture),
         and the eye reads the bubbles as finished the moment they cover the frame — so
         the natural next gesture arrives inside that window, and it used to be thrown
         away. Daniel: "the text only rises after ANOTHER scroll". It did: the first one
         never counted.

         Only a gesture that starts here counts — a fresh one after 120ms of quiet — and
         only while its events are still GROWING. That second test is what keeps the old
         double-step out: a momentum tail that reappears after a stalled frame also looks
         fresh, but a tail decays event by event and a hand does not. */
      let pending = 0;       // direction of the banked step, 0 for none
      let banking = false;   // a fresh gesture is being weighed for the bank
      let bankAcc = 0;
      let bankN = 0;         // events weighed so far
      let bankFirst = 0;     // size of its first event; later ones must not fall under it

      const wide = () => window.matchMedia("(min-width: 1024px)").matches;

      /* The stops, rebuilt from live geometry every time they are needed — the page is
         sized in viewport units, so every one of these moves when the window does.

         `flavors-hold` pins the cards for its own height less one viewport, and the
         bubble reveal runs across exactly that pin. Section three then pins for its
         height less one viewport, and its four flashes divide the last 80% of that into
         four equal steps, so whole steps are where a flash is settled. */
      const plan = () => {
        const hold = document.getElementById("flavors-hold");
        const sec = document.getElementById("why-nola");
        if (!hold || !sec) return null;
        const vh = window.innerHeight;
        const holdTop = hold.getBoundingClientRect().top + window.scrollY;
        const secTop = sec.getBoundingClientRect().top + window.scrollY;
        const travel = sec.offsetHeight - vh;
        const holdPin = hold.offsetHeight - vh;
        if (travel < 1 || holdPin < 1 || secTop <= holdTop) return null;
        const max = Math.max(0, document.documentElement.scrollHeight - vh);

        /* Where the reveal is finished, as a share of the whole bubbles-and-dock move.
           0.90 is the last bubble's end on the pin (see ZoomBridge's BUBBLES). */
        const d = (0.9 * holdPin) / (secTop - holdTop);

        const list = [
          { y: 0 },
          { y: holdTop, ms: SS_MS.cards },
          { y: secTop, ms: SS_MS.reveal, ease: ssRevealEase(d) },
          /* Section three's own step boundaries, not a copy of them. It used to be five
             hard-coded fifths here, which silently went wrong the moment the flash table
             changed length — the stops would have landed between states. */
          ...S3_STOP_AT.map((q, i) => ({
            y: secTop + q * travel,
            ms: i === 0 ? SS_MS.head : SS_MS.flash,
          })),
        ];
        /* Everything after the pin is one state per section: what's inside, the reviews
           conveyor (which runs on a clock, so it needs nothing else from here), the CTA
           and the footer. A section top past the page's end is clamped to the end. */
        ["inside", "reviews", "shop", "find-us"].forEach((id) => {
          const el = document.getElementById(id);
          if (!el) return;
          const top = Math.min(max, el.getBoundingClientRect().top + window.scrollY);
          if (top > list[list.length - 1].y + 40) list.push({ y: top, ms: SS_MS.tail });
        });
        if (max > list[list.length - 1].y + 40) list.push({ y: max, ms: SS_MS.tail });
        return list;
      };


      /* The page is free again. The refractory starts here — and a banked gesture, which
         is the user's and not momentum, goes straight out without waiting for it. */
      const settle = () => {
        clearTimeout(guard);
        busy = false;
        settledAt = performance.now();
        if (pending) {
          const dir = pending;
          pending = 0;
          setTimeout(() => { if (!busy) go(dir); }, 0);
        }
      };

      const run = (y, ms, ease) => {
        busy = true;
        lenis.scrollTo(y, {
          duration: ms / 1000,
          /* Linear unless a stop says otherwise. Every animation on this page already
             carries its own curve, so the scroll has to be a neutral clock; easing it as
             well would square those curves into a sluggish start and a long tail. */
          easing: ease || ((t) => t),
          force: true,   // Lenis is stopped, and only this may move it
          lock: true,    // a hard flick mid-step cannot drag it off target
          onComplete: settle,
        });
        /* Lenis drops onComplete if something retargets the animation, and a stuck
           `busy` would kill every later gesture. `settle` clears this on a normal
           landing: left to fire, it re-stamped `settledAt` 260ms after the step had
           already settled, and the 450ms dead time quietly became 710ms. Measured: a
           gesture 520ms after landing was thrown away. */
        clearTimeout(guard);
        guard = setTimeout(settle, ms + 260);
      };

      const nearest = (list, y) => {
        let best = 0, bd = Infinity;
        list.forEach((s, i) => {
          const d = Math.abs(s.y - y);
          if (d < bd) { bd = d; best = i; }
        });
        return { best, bd };
      };

      let firstCatch = true;
      const engage = (list, y) => {
        engaged = true;
        /* Scroll-snap and programmatic scrolling do not mix: the browser grabs the page
           mid-scrollTo and finishes the move itself. The snap targets stay in the markup
           as the fallback for anyone this controller does not run for — narrow windows,
           reduced motion, no Lenis — so they go off only while it is actually driving. */
        document.documentElement.style.scrollSnapType = "none";
        lenis.stop();
        const { best, bd } = nearest(list, y);
        index = best;
        if (bd <= 2) { firstCatch = false; return; }
        /* The first catch of a session is a cut, not a move. A reload restores whatever
           scroll position you were at, and animating from there plays a section's entrance
           at a speed nobody asked for — it reads as the page lurching by itself the moment
           it loads. Every later catch still animates. */
        if (firstCatch) {
          firstCatch = false;
          lenis.scrollTo(list[index].y, { immediate: true, force: true });
          return;
        }
        /* Land on the nearest state at the speed the move into it would have taken for
           the part that is left, so arriving from a reload or an anchor link reads as
           the sequence catching you rather than as a yank. */
        const seg = Math.max(1, Math.min(list.length - 1, best === 0 ? 1 : best));
        const len = Math.abs(list[seg].y - list[seg - 1].y) || 1;
        run(list[index].y, Math.max(320, (list[seg].ms || 900) * Math.min(1, bd / len)));
      };

      const letGo = () => {
        if (!engaged) return;
        engaged = false;
        busy = false;
        clearTimeout(guard);
        document.documentElement.style.removeProperty("scroll-snap-type");
        lenis.start();
      };

      const go = (dir) => {
        const list = plan();
        if (!list) return;
        const next = index + dir;
        if (next < 0 || next > list.length - 1) return;   // the ends are the ends
        const seg = Math.max(index, next);                 // the move's own duration
        index = next;
        run(list[index].y, list[seg].ms || 900, dir > 0 ? list[seg].ease : null);
      };

      /* The cut under the Curtain (Curtain.jsx) — a nav link lands the page on the
         section's STATE, instantly, with the screen covered. false hands the jump back to
         the curtain's own fallback (not engaged: a narrow window, or no plan). `flavors`
         is the cards-locked state and `why-nola` the docked one after the bubbles — the
         section elements themselves start earlier than the state the reader means. */
      const jumpTo = (id) => {
        /* The machine engages lazily — at mount the plan may not build yet (the page is
           still laying out), and until the first scroll event nothing retries. A click
           before any scroll used to fall through to the plain handler, whose first pixel
           of movement then woke this up, and the first catch CUT the page back to its
           stop mid-move: the click did nothing. So engage here, on demand. */
        if (!engaged) sync();
        if (!engaged) return false;
        const list = plan();
        if (!list) return false;
        let y;
        if (id === "top") y = 0;
        else if (id === "flavors") y = list[1].y;
        else if (id === "why-nola") y = list[2].y;
        else {
          const el = document.getElementById(id);
          if (!el) return false;
          const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          y = Math.min(max, el.getBoundingClientRect().top + window.scrollY);
        }
        index = nearest(list, y).best;
        pending = 0; banking = false; acc = 0; spent = true;
        clearTimeout(guard);
        busy = false;
        lenis.scrollTo(list[index].y, { immediate: true, force: true });
        settledAt = performance.now();   // the refractory, so the wheel that clicked cannot step again at once
        return true;
      };
      window.__siteSteps = { jumpTo, state: () => ({ engaged, busy, index, firstCatch }) };   // state() is read-only, for the verification scripts

      const sync = () => {
        const list = plan();
        if (!list || !wide()) { letGo(); return; }
        if (engaged || busy) return;
        engage(list, window.scrollY);
      };

      /* A scrollbar drag is the one way to move the page while Lenis is stopped. Settle
         onto the nearest state once it is over rather than fighting it while it happens. */
      const onScroll = () => {
        if (!engaged) { sync(); return; }
        if (busy) return;
        clearTimeout(resync);
        resync = setTimeout(() => {
          const list = plan();
          if (!list || !engaged || busy) return;
          const slack = window.innerHeight * SS_RESYNC_VH;
          if (Math.abs(window.scrollY - list[index].y) < slack) return;
          engage(list, window.scrollY);
        }, 220);
      };

      /* Capture phase, so this reads the gesture before Lenis's own wheel listener.
         Lenis is stopped and will only preventDefault and return, so the two never
         disagree about where the page should be. */
      const onWheel = (e) => {
        if (!engaged) return;
        e.preventDefault();
        const now = performance.now();
        const gap = now - lastEvt;
        lastEvt = now;
        /* A step is on its way. Nothing that arrives now is banked, and the gesture is
           not re-armed either — the order of these two lines matters. Re-arming first
           meant a stall mid-step (a long frame, a GC pause: any gap over 120ms) let the
           decaying momentum of the SAME flick count as a fresh gesture the instant the
           step landed, and one hard flick jumped three states. Caught exactly that under
           load once the moves got 20% shorter and the windows with it. */
        if (busy || now - settledAt < SS_REFRACTORY) {
          acc = 0;
          const px = ssPx(e);
          const size = Math.abs(px);
          if (gap > SS_GESTURE_GAP) { banking = true; bankAcc = 0; bankN = 0; bankFirst = size; }
          if (banking && size > 0) {
            if (size < bankFirst) { banking = false; return; }   // decaying: a tail
            bankAcc += px;
            bankN += 1;
            /* Never on one event. A frame stall queues up a flick's momentum and lets it
               out in a burst, and the first event of that burst is both "fresh" and big
               enough on its own — reproduced: a 300ms stall mid-step banked a second step
               off a single 37px event. Two events are the least it takes to see whether
               the thing is growing. (A single mouse-wheel notch in the dead time is
               therefore not banked; the next notch works as before.) */
            if (bankN >= 2 && Math.abs(bankAcc) >= SS_WHEEL_START) {
              banking = false;
              pending = bankAcc > 0 ? 1 : -1;
              /* In the dead time after a landing there is nothing left to wait for. */
              if (!busy) settle();
            }
          }
          return;
        }
        banking = false;
        if (gap > SS_GESTURE_GAP) { acc = 0; spent = false; peak = 0; }
        const px = ssPx(e);
        peak = Math.max(peak, Math.abs(px));
        acc += px;
        if (Math.abs(acc) < (spent ? SS_WHEEL_CONT : SS_WHEEL_START)) return;
        /* Still pushing, or just coasting? Only the former may take a second state out of
           one gesture. */
        if (spent && Math.abs(px) < peak * SS_TAIL_RATIO) { acc = 0; return; }
        const dir = acc > 0 ? 1 : -1;
        acc = 0;
        spent = true;
        go(dir);
      };

      const KEY = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
      const onKey = (e) => {
        if (!engaged) return;
        const t = e.target;
        const tag = ((t && t.tagName) || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || (t && t.isContentEditable)) return;
        let dir = KEY[e.key];
        if (e.key === " " || e.key === "Spacebar") dir = e.shiftKey ? -1 : 1;
        if (!dir) return;
        e.preventDefault();
        if (busy || e.repeat) return;
        go(dir);
      };

      let ty = 0, tspent = false;
      const onTouchStart = (e) => { ty = e.touches[0].clientY; tspent = false; };
      const onTouchMove = (e) => {
        if (!engaged) return;
        e.preventDefault();
        if (busy || tspent) return;
        const dy = ty - e.touches[0].clientY;
        if (Math.abs(dy) < SS_SWIPE_PX) return;
        tspent = true;
        go(dy > 0 ? 1 : -1);
      };
      const onTouchEnd = () => { tspent = false; };

      const onResize = () => { if (!wide()) letGo(); sync(); };

      window.addEventListener("wheel", onWheel, { passive: false, capture: true });
      window.addEventListener("keydown", onKey);
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      /* Once now, and again when the page has finished loading: the plan depends on the
         sections' heights, which settle with the images and fonts. */
      window.addEventListener("load", sync);
      sync();

      return () => {
        if (window.__siteSteps && window.__siteSteps.jumpTo === jumpTo) delete window.__siteSteps;
        clearTimeout(guard);
        clearTimeout(resync);
        window.removeEventListener("wheel", onWheel, { capture: true });
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("load", sync);
        document.documentElement.style.removeProperty("scroll-snap-type");
        letGo();
      };
    }
  }, []);

  return null;
}

export default SiteSteps;
