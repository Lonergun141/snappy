"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { CaptureBooth } from "@/components/CaptureBooth";
import { BoothDevice, Lens } from "@/components/BoothDevice";
import { StripView } from "@/components/StripView";
import { Button, ButtonLink } from "@/components/ui";
import { formatStamp, isHosted, renderStripPng, subscribeHosted } from "@/lib/booth";
import type { Strip } from "@/lib/strips";

export function StripRoom({ initial }: { initial: Strip }) {
  const [strip, setStrip] = useState(initial);
  const [justPrinted, setJustPrinted] = useState(false);
  const [shootHere, setShootHere] = useState(false);
  const hosted = useSyncExternalStore(
    subscribeHosted,
    () => isHosted(initial.id),
    () => null,
  );

  const printed = (s: Strip) => {
    setStrip(s);
    setJustPrinted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (strip.status === "complete") return <PrintedStrip strip={strip} animate={justPrinted} />;
  if (hosted === null) return null;
  if (hosted && !shootHere) return <Waiting strip={strip} onPrinted={printed} onShootHere={() => setShootHere(true)} />;

  return (
    <CaptureBooth
      mode="guest"
      partnerFrames={strip.hostFrames}
      lockedFilter={strip.filter}
      onSubmit={async (frames) => {
        const res = await fetch(`/api/strips/${strip.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ frames }),
        });
        const data = (await res.json().catch(() => ({}))) as Partial<Strip> & { error?: string };
        if (res.status === 409) {
          // Someone else finished it first: show what was printed.
          const latest = await fetch(`/api/strips/${strip.id}`).then((r) => r.json() as Promise<Strip>);
          printed(latest);
          return;
        }
        if (!res.ok || !data.id) throw new Error(data.error ?? "Could not print the strip. Try again.");
        printed(data as Strip);
      }}
    />
  );
}

function Waiting({
  strip,
  onPrinted,
  onShootHere,
}: {
  strip: Strip;
  onPrinted: (s: Strip) => void;
  onShootHere: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const url = typeof window === "undefined" ? `/s/${strip.id}` : `${window.location.origin}/s/${strip.id}`;
  const onPrintedRef = useRef(onPrinted);
  useEffect(() => {
    onPrintedRef.current = onPrinted;
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection after mount
    setCanShare(typeof navigator.share === "function");
  }, []);

  // Watch for the other half to land.
  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/strips/${strip.id}`, { cache: "no-store" });
        if (!res.ok) return;
        const next = (await res.json()) as Strip;
        if (!stopped && next.status === "complete") onPrintedRef.current(next);
      } catch {
        /* offline for a moment; try again next tick */
      }
    };
    const timer = setInterval(tick, 4000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [strip.id]);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto grid w-full max-w-[1240px] items-center gap-14 px-5 pb-24 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:pt-12">
      <div className="order-2 mx-auto w-full max-w-[380px] pb-24 lg:order-1">
        <BoothDevice
          lights="on"
          face={<Lens />}
          belowSlot={
            <motion.div
              initial={{ y: "-100%" }}
              animate={{ y: "-38%" }}
              transition={{ duration: 2.2, ease: [0.45, 0, 0.2, 1], delay: 0.3 }}
            >
              <StripView
                left={strip.hostFrames}
                right={[null, null, null]}
                width="min(56vw, 240px)"
                stamp={<span className="opacity-60">waiting for the other half</span>}
              />
            </motion.div>
          }
        />
      </div>

      <div className="order-1 lg:order-2">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-flash">
          <span className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-flash/60" />
            <span className="relative size-2 rounded-full bg-flash" />
          </span>
          Waiting for the other half
        </p>
        <h1 className="mt-4 font-display text-[clamp(36px,4.6vw,60px)] font-extrabold leading-[0.96] tracking-[-0.045em]">
          Your half is in.
          <br />
          <span className="text-ink/35">Send them the link.</span>
        </h1>
        <p className="mt-5 max-w-[440px] text-[16px] leading-[1.55] text-ink-2">
          When they shoot their three frames, the strip prints here too. Leave this page open, or come back to the same
          link later.
        </p>

        <div className="mt-8 flex max-w-[520px] items-center gap-2 rounded-full bg-shell p-1.5 pl-5 ring-1 ring-line shadow-[0_18px_36px_-22px_rgb(60_48_30/0.5)]">
          <label htmlFor="share-link" className="sr-only">
            Strip link
          </label>
          <input
            id="share-link"
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-ink-2 outline-none"
          />
          <Button variant={copied ? "flash" : "ink"} onClick={copy} className="min-h-11 min-w-[104px] px-4 text-[14px]">
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {canShare && (
            <Button
              variant="flash"
              onClick={() => navigator.share({ title: "Shoot your half of our strip", url }).catch(() => {})}
            >
              Send the link
            </Button>
          )}
          <Button variant="ghost" onClick={onShootHere}>
            They&rsquo;re here: shoot their half on this device
          </Button>
        </div>
      </div>
    </div>
  );
}

function PrintedStrip({ strip, animate }: { strip: Strip; animate: boolean }) {
  const paper = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stamp = formatStamp(strip.completedAt ?? strip.createdAt);

  useEffect(() => {
    const el = paper.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(el, { yPercent: 0, y: 0 });
        return;
      }
      gsap
        .timeline({ delay: animate ? 0.4 : 0.15 })
        .fromTo(el, { yPercent: -100, y: 0 }, { yPercent: 0, y: 0, duration: animate ? 3.2 : 1.6, ease: "power2.inOut" })
        .fromTo(el, { rotate: 1.4 }, { rotate: 0, duration: 1.6, ease: "elastic.out(1, 0.4)" }, "-=0.2");
    });
    return () => ctx.revert();
  }, [animate]);

  async function download() {
    setSaving(true);
    setError(null);
    try {
      const blob = await renderStripPng(strip.hostFrames, strip.guestFrames, stamp);
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `snappy-strip-${strip.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch {
      setError("Could not save the strip. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-[1240px] items-center gap-14 px-5 pb-24 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:pt-12">
      <div className="mx-auto w-full max-w-[400px] pb-20 lg:pb-[180px]">
        <BoothDevice
          lights="on"
          face={<Lens />}
          belowSlot={
            <div ref={paper} className="origin-top" style={{ transform: "translateY(-100%)" }}>
              <StripView
                left={strip.hostFrames}
                right={strip.guestFrames}
                width="min(66vw, 300px)"
                stamp={<span suppressHydrationWarning>{stamp}</span>}
              />
            </div>
          }
        />
      </div>

      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-flash">Both halves are in</p>
        <h1 className="mt-4 font-display text-[clamp(40px,5vw,68px)] font-extrabold leading-[0.94] tracking-[-0.045em]">
          Your strip
          <br />
          is printed.
        </h1>
        <p className="mt-5 max-w-[420px] text-[16px] leading-[1.55] text-ink-2">
          The same strip is on this link for both of you. Save a copy to keep it, or start another one.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={download} disabled={saving} className="min-w-[180px]">
            {saving ? "Developing…" : "Save the strip"}
          </Button>
          <ButtonLink href="/booth" variant="ghost">
            Start another strip
          </ButtonLink>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-[14px] text-flash-deep">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
