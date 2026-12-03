"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaptureBooth } from "@/components/CaptureBooth";
import { Envelope, PresentedStrip } from "@/components/Envelope";
import { StripView } from "@/components/StripView";
import { Button, ButtonLink, TextAction } from "@/components/ui";
import { formatStamp, isHosted, joinNames, renderStripPng, subscribeHosted } from "@/lib/booth";
import type { Strip } from "@/lib/strips";

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase().replace(",", "");

export function StripRoom({ initial }: { initial: Strip }) {
  const [strip, setStrip] = useState(initial);
  const [justPrinted, setJustPrinted] = useState(false);
  const [view, setView] = useState<"letter" | "booth">("letter");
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

  if (strip.status === "complete") return <Delivered strip={strip} animate={justPrinted} />;
  // Before hydration (hosted === null) render the guest's letter: it's who opens links cold.
  if (hosted && !shootHere) return <Waiting strip={strip} onPrinted={printed} onShootHere={() => setShootHere(true)} />;
  if (!shootHere && view === "letter") return <Letter strip={strip} onReply={() => setView("booth")} />;

  return (
    <CaptureBooth
      mode="guest"
      partnerFrames={strip.hostFrames}
      partnerName={strip.hostName}
      lockedFilter={strip.filter}
      letter={strip.hostNote ? <NoteCard by={strip.hostName ? `From ${strip.hostName}` : "From the first half"} note={strip.hostNote} className="mb-6" /> : null}
      onSubmit={async (frames, _filter, who) => {
        const res = await fetch(`/api/strips/${strip.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ frames, ...who }),
        });
        const data = (await res.json().catch(() => ({}))) as Partial<Strip> & { error?: string };
        if (res.status === 409) {
          // Someone else finished it first: show what was printed.
          const latest = await fetch(`/api/strips/${strip.id}`).then((r) => r.json() as Promise<Strip>);
          printed(latest);
          return;
        }
        if (!res.ok || !data.id) throw new Error(data.error ?? "Could not post your reply. Try again.");
        printed(data as Strip);
      }}
    />
  );
}

/** A small paper card carrying what someone wrote, in their hand. */
function NoteCard({ by, note, className = "" }: { by: string; note: string; className?: string }) {
  return (
    <figure className={`bg-paper px-5 py-4 text-center shadow-[inset_0_0_0_1.5px_var(--color-ink),0_14px_24px_-20px_rgb(92_31_43/0.7)] ${className}`}>
      <blockquote className="font-hand text-[26px] font-bold leading-[1.15] [text-wrap:balance]">{note}</blockquote>
      <figcaption className="mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-2">
        {by}
      </figcaption>
    </figure>
  );
}

function EnvelopeWithStrip({
  strip,
  rightFrames,
  postmarked,
  stamp,
  to,
  from,
  rise = "-70%",
  animate = false,
}: {
  strip: Strip;
  rightFrames: (string | null)[];
  postmarked: ("left" | "right")[];
  stamp: ReactNode;
  to: string;
  from: string;
  rise?: string;
  animate?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="mx-auto w-[min(70vw,340px,33svh)] lg:w-[min(340px,40svh)]">
      <Envelope
        to={to}
        from={from}
        contents={
          <motion.div
            initial={animate && !reduce ? { y: "-6%" } : false}
            animate={{ y: rise }}
            transition={{ duration: animate ? 2.4 : 0.9, ease: [0.16, 1, 0.3, 1], delay: animate ? 0.4 : 0.1 }}
          >
            <StripView
              width="62cqw"
              left={strip.hostFrames}
              right={rightFrames}
              names={{ left: strip.hostName ?? "First half", right: strip.guestName ?? "Second half" }}
              postmarked={postmarked}
              postmarkDate={shortDate(strip.createdAt)}
              stamp={stamp}
            />
          </motion.div>
        }
      />
    </div>
  );
}

/** What the guest sees first: who it's from, their half, then the invitation to reply. */
function Letter({ strip, onReply }: { strip: Strip; onReply: () => void }) {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-4 pb-36 pt-5 sm:px-8 lg:pb-16 lg:pt-5">
      <h1 className="title-card max-w-[760px] text-[clamp(28px,4vw,52px)] leading-[1.04]">
        {strip.hostName ? `A letter from ${strip.hostName}` : "A letter has arrived"}
      </h1>
      <p className="mx-auto mt-3 max-w-[440px] text-center text-[17px] text-ink-2">
        They posted the first half of a photobooth strip. The second half is yours.
      </p>
      <div className="mt-5 grid w-full items-center gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
        <div className="order-first flex justify-center lg:justify-end">
          {strip.hostNote && <NoteCard by={strip.hostName ? `From ${strip.hostName}` : "From the first half"} note={strip.hostNote} className="w-full max-w-[300px] -rotate-[1.5deg]" />}
        </div>
        <PresentedStrip
          to={strip.hostName ? `To ${strip.hostName}'s other half` : "To the other half"}
          from={strip.hostName ? `From ${strip.hostName}` : "From the first half"}
          strip={
            <StripView
              width="80cqw"
              left={strip.hostFrames}
              right={[null, null, null]}
              names={{ left: strip.hostName ?? "First half", right: "Your half" }}
              postmarked={["left"]}
              postmarkDate={shortDate(strip.createdAt)}
              stamp="Awaiting your half"
            />
          }
        />
        {/* the note's mirror on the other flank: the bureau's return slip */}
        <div className="hidden justify-start lg:flex">
          <figure className="w-full max-w-[300px] rotate-[1.5deg] bg-paper px-5 py-4 text-center shadow-[inset_0_0_0_1.5px_var(--color-ink),inset_0_0_0_5px_var(--color-paper),inset_0_0_0_6px_var(--color-ink),0_14px_24px_-20px_rgb(92_31_43/0.7)]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.2em]">Return postage paid</p>
            <p className="mt-1.5 text-[15px] leading-[1.45] text-ink-2">Reply whenever you like. The strip waits.</p>
          </figure>
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-ink bg-post px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 text-center lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0">
        <Button onClick={onReply} className="w-full max-w-[420px] lg:w-auto">
          Take my three frames
        </Button>
        <p className="mt-2 text-center text-[13px] text-ink-2 lg:mt-3 lg:text-[14px]">About twenty seconds. Nothing is sent until you post it.</p>
      </div>
    </div>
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
  const [checkedAt, setCheckedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const url = typeof window === "undefined" ? `/s/${strip.id}` : `${window.location.origin}/s/${strip.id}`;
  const onPrintedRef = useRef(onPrinted);
  useEffect(() => {
    onPrintedRef.current = onPrinted;
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection after mount
    setCanShare(typeof navigator.share === "function");
  }, []);

  // Check the post for the other half, and say when we last looked.
  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      if (stopped || document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/strips/${strip.id}`, { cache: "no-store" });
        if (!res.ok) return;
        const next = (await res.json()) as Strip;
        if (stopped) return;
        setCheckedAt(Date.now());
        if (next.status === "complete") {
          document.title = "Delivered · Snappy";
          onPrintedRef.current(next);
        }
      } catch {
        /* offline for a moment; try again next tick */
      }
    };
    const timer = setInterval(tick, 5000);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      stopped = true;
      clearInterval(timer);
      clearInterval(clock);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [strip.id]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the field is selectable */
    }
  }

  const ago = Math.max(0, Math.round((now - checkedAt) / 1000));
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-4 pb-20 pt-8 sm:px-8">
      <h1 className="title-card text-[clamp(28px,4vw,52px)] leading-[1.04]">Your half is in the post</h1>
      <p className="mx-auto mt-3 max-w-[460px] text-center text-[17px] text-ink-2">
        Send them the address below. When their half arrives, the strip completes here and on their side.
      </p>

      <div className="mt-8 grid w-full items-center gap-10 lg:grid-cols-[1fr_auto_1fr]">
        <div className="flex justify-center lg:justify-end">
          {strip.hostNote && <NoteCard by={strip.hostName ? `From ${strip.hostName}` : "From the first half"} note={strip.hostNote} className="w-full max-w-[300px] -rotate-[1.5deg]" />}
        </div>
        <EnvelopeWithStrip
          strip={strip}
          rightFrames={[null, null, null]}
          postmarked={["left"]}
          stamp="Awaiting the second half"
          to="To the other half"
          from={strip.hostName ? `From ${strip.hostName}` : "From the first half"}
          rise="-74%"
        />
        <div className="flex flex-col items-center gap-4 lg:items-start">
          <div className="w-full max-w-[360px] bg-paper p-1.5 shadow-[0_18px_30px_-24px_rgb(92_31_43/0.6)]">
            <div className="border-[1.5px] border-ink px-5 py-5">
              <label htmlFor="share-link" className="block text-center text-[12px] font-semibold uppercase tracking-[0.2em]">
                The strip&rsquo;s address
              </label>
              <input
                id="share-link"
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="mt-3 h-11 w-full border-b-[1.5px] border-ink bg-transparent text-center text-[16px] outline-none"
              />
              <div className="mt-4 grid gap-2">
                {canShare && (
                  <Button onClick={() => navigator.share({ title: "Your half of our strip, please", url }).catch(() => {})}>
                    Send the address
                  </Button>
                )}
                <Button variant={canShare ? "paper" : "plaque"} onClick={copy}>
                  {copied ? "Copied" : "Copy the address"}
                </Button>
              </div>
            </div>
          </div>
          <p className="text-center text-[14px] text-ink-2 lg:text-left" aria-live="off">
            Checked the post {ago <= 1 ? "just now" : `${ago} seconds ago`}.
          </p>
          <TextAction onClick={onShootHere}>They&rsquo;re here: take their half on this device</TextAction>
        </div>
      </div>
    </div>
  );
}

function Delivered({ strip, animate }: { strip: Strip; animate: boolean }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const names = joinNames(strip.hostName, strip.guestName);
  const stamp = formatStamp(strip.completedAt ?? strip.createdAt);
  const caption = names ? `${names} · ${stamp}` : stamp;

  useEffect(() => {
    if (animate) document.title = "Delivered · Snappy";
  }, [animate]);

  async function download() {
    setSaving(true);
    setError(null);
    try {
      const blob = await renderStripPng(strip.hostFrames, strip.guestFrames, caption);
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
    <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center px-4 pb-16 pt-5 sm:px-8">
      <h1 className="title-card text-[clamp(30px,4.4vw,56px)] leading-[1.02]">Delivered</h1>
      <p className="mx-auto mt-3 max-w-[460px] text-center text-[17px] text-ink-2">
        {names ? `${names}, your strip is complete.` : "Your strip is complete."} The same strip lives at this address for both of you.
      </p>

      <div className="mt-5 grid w-full items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
        <div className="hidden justify-end lg:flex">
          {strip.hostNote && <NoteCard by={strip.hostName ? `From ${strip.hostName}` : "From the first half"} note={strip.hostNote} className="w-full max-w-[280px] -rotate-[1.5deg]" />}
        </div>
        <PresentedStrip
          to={strip.hostName ?? "To the first half"}
          from={strip.guestName ? `Reply from ${strip.guestName}` : "Reply enclosed"}
          strip={
            <motion.div
              initial={animate ? { y: 40, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            >
              <StripView
                width="80cqw"
                left={strip.hostFrames}
                right={strip.guestFrames}
                names={{ left: strip.hostName ?? "First half", right: strip.guestName ?? "Second half" }}
                postmarked={["left", "right"]}
                postmarkDate={shortDate(strip.createdAt)}
                stamp={<span suppressHydrationWarning>{caption}</span>}
              />
            </motion.div>
          }
        />
        <div className="hidden justify-start lg:flex">
          {strip.guestNote && (
            <NoteCard by={strip.guestName ? `From ${strip.guestName}` : "From the second half"} note={strip.guestNote} className="w-full max-w-[280px] rotate-[1.5deg]" />
          )}
        </div>
      </div>

      {(strip.hostNote || strip.guestNote) && (
        <div className="mt-6 grid w-full max-w-[400px] grid-cols-2 gap-3 lg:hidden">
          {strip.hostNote ? <NoteCard by={strip.hostName ? `From ${strip.hostName}` : "From the first half"} note={strip.hostNote} className="-rotate-[1.5deg] !px-3 [&_blockquote]:text-[20px]" /> : <span />}
          {strip.guestNote ? <NoteCard by={strip.guestName ? `From ${strip.guestName}` : "From the second half"} note={strip.guestNote} className="rotate-[1.5deg] !px-3 [&_blockquote]:text-[20px]" /> : <span />}
        </div>
      )}

      <div className="mt-5 flex w-full flex-col items-center justify-center gap-3 sm:mt-6 sm:flex-row">
        <Button onClick={download} disabled={saving} className="w-full sm:w-auto sm:min-w-[220px]">
          {saving ? "Developing…" : "Save the strip"}
        </Button>
        <ButtonLink href="/booth" variant="paper" className="w-full sm:w-auto">
          Start another strip
        </ButtonLink>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-[15px] font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
