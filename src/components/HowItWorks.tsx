"use client";

import { motion, useReducedMotion } from "motion/react";
import { DemoFrame } from "./DemoFrame";

const loop = { repeat: Infinity, ease: "easeInOut" as const };

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-8 border-t border-line bg-paper">
      <div className="mx-auto w-full max-w-[1240px] px-5 py-24 sm:px-8 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="max-w-[620px] font-display text-[clamp(34px,4.4vw,56px)] font-extrabold leading-[0.98] tracking-[-0.04em]">
            How a strip gets made when you&rsquo;re not in the same booth
          </h2>
          <p className="max-w-[340px] text-[16px] leading-[1.55] text-ink-2">
            Nobody has to be online at the same time. The strip just waits on the left until the right side is
            shot.
          </p>
        </div>

        <ol className="mt-16 grid gap-5 md:grid-cols-3">
          <Step n="01" title="Shoot your half" body="A 3-2-1 countdown, a flash, three frames. Redo any frame until you like it.">
            <Countdown />
          </Step>
          <Step n="02" title="Send the link" body="Accept your frames and you get one link. Text it, DM it, put it in the group chat.">
            <LinkChip />
          </Step>
          <Step n="03" title="They finish the strip" body="They shoot their three on their own phone or laptop. The strip prints for both of you.">
            <MiniStrip />
          </Step>
        </ol>
      </div>
    </section>
  );
}

function Step({ n, title, body, children }: { n: string; title: string; body: string; children: React.ReactNode }) {
  return (
    <li className="group flex flex-col overflow-hidden rounded-[28px] bg-shell ring-1 ring-line transition-[transform,box-shadow] duration-300 ease-[var(--ease-snap)] hover:-translate-y-0.5 hover:shadow-[0_24px_40px_-24px_rgb(60_48_30/0.35)]">
      <div className="relative grid aspect-[5/4] place-items-center overflow-hidden bg-paper-2/60">{children}</div>
      <div className="flex flex-1 flex-col gap-2 p-7">
        <span className="font-mono text-[11px] tracking-[0.14em] text-flash">{n}</span>
        <h3 className="font-display text-[24px] font-bold tracking-[-0.03em]">{title}</h3>
        <p className="text-[15px] leading-[1.55] text-ink-2">{body}</p>
      </div>
    </li>
  );
}

function Countdown() {
  const reduce = useReducedMotion();
  return (
    <div className="grain relative aspect-[4/3] w-[62%] overflow-hidden rounded-[16px] bg-ink shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)]">
      <DemoFrame side="left" pose={2} />
      {!reduce &&
        ["3", "2", "1"].map((num, i) => (
          <motion.span
            key={num}
            className="absolute inset-0 grid place-items-center font-display text-[64px] font-extrabold text-shell"
            initial={{ opacity: 0, scale: 1.4 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [1.4, 1, 1, 0.9] }}
            transition={{ ...loop, duration: 3.2, times: [0, 0.06, 0.22, 0.28], delay: i * 0.8 }}
          >
            {num}
          </motion.span>
        ))}
      <motion.div
        className="absolute inset-0 bg-white"
        initial={{ opacity: 0 }}
        animate={reduce ? { opacity: 0 } : { opacity: [0, 0, 0.95, 0] }}
        transition={{ ...loop, duration: 3.2, times: [0, 0.75, 0.77, 0.9] }}
      />
      <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/40 px-2 py-1 font-mono text-[10px] text-shell backdrop-blur">
        <span className="size-1.5 rounded-full bg-flash" />
        2 / 3
      </span>
    </div>
  );
}

function LinkChip() {
  const reduce = useReducedMotion();
  return (
    <div className="flex w-[78%] items-center gap-2 rounded-full bg-shell p-1.5 pl-5 shadow-[0_18px_36px_-18px_rgb(60_48_30/0.45)] ring-1 ring-line">
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink-2">snappy-jet-zeta.vercel.app/s/k7m2xq9</span>
      <motion.span
        className="relative grid h-9 w-[78px] place-items-center overflow-hidden rounded-full bg-ink text-[12px] font-medium text-shell"
        animate={reduce ? undefined : { backgroundColor: ["#1c1a17", "#1c1a17", "#e2412e", "#e2412e", "#1c1a17"] }}
        transition={{ ...loop, duration: 3, times: [0, 0.4, 0.45, 0.85, 0.9] }}
      >
        <motion.span
          className="absolute"
          animate={reduce ? undefined : { y: [0, 0, -24, -24, 0], opacity: [1, 1, 0, 0, 1] }}
          transition={{ ...loop, duration: 3, times: [0, 0.4, 0.45, 0.85, 0.9] }}
        >
          Copy
        </motion.span>
        <motion.span
          className="absolute"
          initial={{ y: 24, opacity: 0 }}
          animate={reduce ? undefined : { y: [24, 24, 0, 0, 24], opacity: [0, 0, 1, 1, 0] }}
          transition={{ ...loop, duration: 3, times: [0, 0.4, 0.45, 0.85, 0.9] }}
        >
          Copied
        </motion.span>
      </motion.span>
    </div>
  );
}

function MiniStrip() {
  const reduce = useReducedMotion();
  return (
    <div className="strip-paper grid w-[42%] grid-cols-2 gap-1.5 p-2 pb-6">
      {[0, 1, 2].map((row) => (
        <div key={row} className="contents">
          <div className="grain relative aspect-[4/3] overflow-hidden bg-ink">
            <DemoFrame side="left" pose={row as 0 | 1 | 2} />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
            <motion.div
              className="grain absolute inset-0 bg-ink"
              initial={{ opacity: reduce ? 1 : 0 }}
              animate={reduce ? undefined : { opacity: [0, 0, 1, 1, 0] }}
              transition={{ ...loop, duration: 3.6, times: [0, 0.15 + row * 0.18, 0.2 + row * 0.18, 0.9, 1] }}
            >
              <DemoFrame side="right" pose={row as 0 | 1 | 2} />
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );
}
