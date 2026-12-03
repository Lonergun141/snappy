"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { Envelope } from "./Envelope";
import { Postmark } from "./Postal";
import { StripView } from "./StripView";

/**
 * The signature moment: your half slides into its envelope, the flap folds shut,
 * the postmark lands, and the envelope leaves. Calls onDone when it has gone.
 */
export function PostingOverlay({
  frames,
  mono,
  name,
  date,
  onDone,
}: {
  frames: string[];
  mono: boolean;
  name: string;
  date: string;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const flap = useRef<SVGSVGElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const env = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => done.current(), 400);
      return () => clearTimeout(t);
    }
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: () => done.current() })
        .from(root.current, { opacity: 0, duration: 0.35, ease: "power2.out" })
        .from(env.current, { y: 60, duration: 0.7, ease: "expo.out" }, 0)
        .fromTo(letter.current, { yPercent: -72 }, { yPercent: 0, duration: 0.9, ease: "power3.inOut" }, 0.45)
        .set(flap.current, { zIndex: 30 }, 1.3)
        .to(flap.current, { scaleY: -1, duration: 0.45, ease: "power2.in" }, 1.3)
        .fromTo(mark.current, { scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.22, ease: "power4.in" }, 1.85)
        .to(env.current, { y: () => -window.innerHeight, rotate: -4, duration: 0.8, ease: "expo.in" }, 2.45);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-post px-6" role="status" aria-label="Posting your half">
      <div ref={env} className="w-[min(80vw,340px)]">
        <Envelope
          contentsRef={letter}
          flapRef={flap}
          to="To the other half"
          from={name ? `From ${name}` : "From the first half"}
          contents={
            <StripView
              width="62cqw"
              left={frames}
              right={[null, null, null]}
              mono={mono}
              names={{ left: name || "You", right: "Them" }}
              stamp="Awaiting the second half"
            />
          }
          pocketOverlay={
            <div ref={mark} className="absolute left-[28%] top-[30%] w-[52%] -rotate-12 opacity-0">
              <Postmark date={date} />
            </div>
          }
        />
      </div>
    </div>
  );
}
