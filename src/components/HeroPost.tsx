"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Envelope } from "./Envelope";
import { StripView } from "./StripView";
import { DemoFrame } from "./DemoFrame";

const left = [0, 1, 2].map((p) => <DemoFrame key={p} side="left" pose={p as 0 | 1 | 2} />);
const right = [0, 1, 2].map((p) => <DemoFrame key={p} side="right" pose={p as 0 | 1 | 2} />);

/**
 * The landing's demonstration: an envelope holding a strip whose first half is posted and
 * whose second half arrives frame by frame once the envelope is on screen.
 * Default (no JS, reduced motion): the waiting state, fully visible.
 */
export function HeroPost() {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [arrived, setArrived] = useState(0); // frames of the second half that have arrived

  useEffect(() => {
    const el = root.current;
    if (!el || reduce) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        [1, 2, 3].forEach((n, i) => timers.push(setTimeout(() => setArrived(n), 1100 + i * 850)));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [reduce]);

  const done = arrived === 3;
  return (
    <div ref={root} className="relative mx-auto w-[min(64vw,330px,30svh)] lg:w-[min(440px,46svh)]">
      <Envelope
        to="To the other half"
        from="From the first half"
        contents={
          <motion.div
            initial={false}
            animate={{ y: done ? "-80%" : "-76%" }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <StripView
              width="62cqw"
              left={left}
              right={right.map((r, i) => (i < arrived ? r : null))}
              names={{ left: "Illustration of the first person", right: "Illustration of the second person" }}
              postmarked={done ? ["left", "right"] : ["left"]}
              postmarkDate="DEC 3 2026"
              stamp={done ? "Complete · Dec 3, 2026" : "Awaiting the second half"}
            />
          </motion.div>
        }
      />
      <p className="sr-only" aria-live="polite">
        {done ? "The second half has arrived. The strip is complete." : ""}
      </p>
    </div>
  );
}
