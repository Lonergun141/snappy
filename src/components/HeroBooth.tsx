"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BoothDevice, Lens, type LightState } from "./BoothDevice";
import { StripView } from "./StripView";
import { DemoFrame } from "./DemoFrame";
import { beep, shutter, unlockAudio } from "@/lib/booth";

const Globe = dynamic(() => import("./Globe"), { ssr: false });

const left = [0, 1, 2].map((p) => <DemoFrame key={p} side="left" pose={p as 0 | 1 | 2} />);
const right = [0, 1, 2].map((p) => <DemoFrame key={p} side="right" pose={p as 0 | 1 | 2} />);

export function HeroBooth() {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const [lights, setLights] = useState<LightState>("off");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(strip.current, { yPercent: 0, y: 0 });
        setLights("on");
        return;
      }
      const pop = (state: LightState) => () => setLights(state);
      const tl = gsap.timeline({ delay: 0.25 });
      tl.from("[data-booth]", { y: 36, opacity: 0, duration: 1.1, ease: "expo.out" })
        .call(pop("on"), [], 0.55)
        .call(pop("off"), [], 0.62)
        .call(pop("on"), [], 0.7);
      // three shots
      for (let i = 0; i < 3; i++) {
        const t = 1.25 + i * 0.55;
        tl.call(pop("flash"), [], t)
          .fromTo(flash.current, { opacity: 0.85 }, { opacity: 0, duration: 0.45, ease: "power2.out" }, t)
          .call(pop("on"), [], t + 0.12);
      }
      // the print feeds out of the slot, settles, and sways once
      tl.fromTo(strip.current, { yPercent: -100, y: 0 }, { yPercent: 0, y: 0, duration: 2.6, ease: "power2.inOut" }, 3.1)
        .fromTo(strip.current, { rotate: 1.6 }, { rotate: 0, duration: 1.6, ease: "elastic.out(1, 0.4)" }, 5.5);
    }, root);
    return () => ctx.revert();
  }, []);

  const snap = () => {
    unlockAudio();
    beep(1320, 50, 0.04);
    shutter();
    setLights("flash");
    gsap.fromTo(flash.current, { opacity: 0.7 }, { opacity: 0, duration: 0.5, ease: "power2.out" });
    setTimeout(() => setLights("on"), 120);
  };

  return (
    <div ref={root} className="relative mx-auto mt-8 w-full max-w-[400px] pb-20 lg:mt-0">
      <Globe className="absolute left-1/2 top-[30%] -z-0 aspect-square w-[135%] sm:w-[205%] -translate-x-1/2 -translate-y-1/2" />
      <div data-booth className="group relative">
        <BoothDevice
          lights={lights}
          face={
            <button
              type="button"
              onClick={snap}
              aria-label="Take a test flash"
              className="grid w-full place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-shell"
            >
              <Lens className="cursor-pointer" />
            </button>
          }
          belowSlot={
            <div ref={strip} style={{ transform: "translateY(-100%)" }} className="origin-top">
              <StripView left={left} right={right} stamp="Dec 3, 2026 7:42pm" width="min(60vw, 244px)" />
            </div>
          }
        />
      </div>
      <div
        ref={flash}
        className="pointer-events-none absolute -inset-x-24 -top-24 bottom-1/3 z-30 bg-[radial-gradient(closest-side,rgb(255_255_255/0.95),rgb(255_250_240/0.6)_45%,transparent)] opacity-0"
      />
    </div>
  );
}
