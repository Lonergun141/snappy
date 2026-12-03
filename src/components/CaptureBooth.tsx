"use client";

import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";
import { BoothDevice, type LightState } from "./BoothDevice";
import { StripView } from "./StripView";
import { Button } from "./ui";
import { beep, grabFrame, shutter, toMono, unlockAudio, wait } from "@/lib/booth";
import type { StripFilter } from "@/lib/strips";

type Phase = "idle" | "starting" | "blocked" | "ready" | "shooting" | "review" | "sending";
const SHOTS = 3;

export function CaptureBooth({
  mode,
  partnerFrames = [],
  lockedFilter,
  onSubmit,
}: {
  mode: "host" | "guest";
  partnerFrames?: string[];
  lockedFilter?: StripFilter;
  onSubmit: (frames: string[], filter: StripFilter) => Promise<void>;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const flash = useRef<HTMLDivElement>(null);
  const run = useRef(0);

  const [phase, setPhase] = useState<Phase>("idle");
  const [filter, setFilter] = useState<StripFilter>(lockedFilter ?? "mono");
  const [frames, setFrames] = useState<(string | null)[]>([null, null, null]);
  const [active, setActive] = useState<number | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [lights, setLights] = useState<LightState>("off");
  const [sound, setSound] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const soundRef = useRef(sound);
  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  const stopCamera = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);
  useEffect(() => () => {
    run.current++;
    stopCamera();
  }, [stopCamera]);

  async function startCamera() {
    unlockAudio();
    setError(null);
    setPhase("starting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play().catch(() => {});
      }
      setLights("on");
      setPhase(frames.every(Boolean) ? "review" : "ready");
    } catch {
      setPhase("blocked");
    }
  }

  async function shoot(indices: number[]) {
    const id = ++run.current;
    const alive = () => run.current === id;
    setError(null);
    setPhase("shooting");
    for (const i of indices) {
      setActive(i);
      for (let n = 3; n >= 1; n--) {
        if (!alive()) return;
        setCount(n);
        if (soundRef.current) beep(n === 1 ? 1175 : 880);
        await wait(820);
      }
      if (!alive()) return;
      setCount(null);
      // The screen itself is the fill light: white first, then the frame.
      setLights("flash");
      gsap.set(flash.current, { opacity: 0.92 });
      if (soundRef.current) shutter();
      await wait(90);
      const v = video.current;
      if (!alive()) return;
      if (!v || v.readyState < 2 || !stream.current?.active) {
        gsap.set(flash.current, { opacity: 0 });
        setLights("off");
        setActive(null);
        setError("The camera stopped. Turn it on again to keep shooting.");
        stopCamera();
        setPhase("idle");
        return;
      }
      const shot = grabFrame(v); // colour; the film is applied on send
      gsap.to(flash.current, { opacity: 0, duration: 0.55, ease: "power2.out" });
      setFrames((f) => f.map((x, j) => (j === i ? shot : x)));
      await wait(160);
      setLights("on");
      await wait(indices.length > 1 ? 950 : 400);
    }
    if (!alive()) return;
    setActive(null);
    setPhase("review");
  }

  function cancel() {
    run.current++;
    setCount(null);
    setActive(null);
    setLights("on");
    gsap.set(flash.current, { opacity: 0 });
    setPhase(frames.every(Boolean) ? "review" : "ready");
  }

  function retakeAll() {
    setFrames([null, null, null]);
    void shoot([0, 1, 2]);
  }

  async function submit() {
    if (!frames.every(Boolean)) return;
    setPhase("sending");
    setError(null);
    try {
      const out = filter === "mono" ? await Promise.all((frames as string[]).map(toMono)) : (frames as string[]);
      await onSubmit(out, filter);
      stopCamera();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send. Try again.");
      setPhase("review");
    }
  }

  const live = phase === "ready" || phase === "shooting" || phase === "review" || phase === "sending";
  const mine = frames.map((f, i) =>
    f ?? (
      <span key="empty" className="absolute inset-0 grid place-items-center font-display text-[18px] font-bold text-shell/25">
        {i + 1}
      </span>
    ),
  );
  const placeholders = partnerFrames.length ? partnerFrames : [null, null, null];
  const left = mode === "host" ? mine : placeholders;
  const right = mode === "host" ? [null, null, null] : mine;
  const mySide = mode === "host" ? "left" : "right";

  return (
    <div className="mx-auto grid w-full max-w-[1240px] items-center gap-10 px-5 pb-20 pt-6 sm:px-8 lg:min-h-[calc(100svh-84px)] lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-14 lg:pb-12 lg:pt-4">
      {/* The booth with its live viewfinder */}
      <div>
        <BoothDevice
          compact
          lights={lights}
          face={
            <div className="grain relative aspect-[4/3] w-full overflow-hidden rounded-[clamp(14px,2.2vw,22px)] bg-ink shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06),0_10px_30px_-12px_rgb(0_0_0/0.6)]">
              <video
                ref={video}
                playsInline
                muted
                className="absolute inset-0 size-full -scale-x-100 object-cover transition-[filter,opacity] duration-500"
                style={{
                  filter: filter === "mono" ? "grayscale(1) contrast(1.14)" : "contrast(1.05)",
                  opacity: live ? 1 : 0,
                }}
              />

              <AnimatePresence>
                {!live && (
                  <motion.div
                    key="idle"
                    className="absolute inset-0 grid place-items-center p-6 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {phase === "blocked" ? (
                      <div className="max-w-[340px] text-shell">
                        <p className="font-display text-[22px] font-bold tracking-[-0.02em]">The booth can&rsquo;t see you</p>
                        <p className="mt-2 text-[14px] leading-[1.5] text-shell/65">
                          Allow camera access for this site in your browser&rsquo;s address bar, then try again.
                        </p>
                        <Button className="mt-5" onClick={startCamera}>
                          Try the camera again
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <span className="relative grid size-16 place-items-center rounded-full bg-shell/8 ring-1 ring-shell/15">
                          <span className="size-6 rounded-full bg-[radial-gradient(circle_at_35%_35%,#6a7ca0,#0b0d12_70%)] ring-2 ring-shell/40" />
                        </span>
                        <Button onClick={startCamera} disabled={phase === "starting"}>
                          {phase === "starting" ? "Waking the camera…" : "Turn on the camera"}
                        </Button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* countdown */}
              <AnimatePresence>
                {count !== null && (
                  <motion.span
                    key={count}
                    className="pointer-events-none absolute inset-0 grid place-items-center font-display text-[clamp(96px,16vw,200px)] font-extrabold leading-none text-shell drop-shadow-[0_6px_30px_rgb(0_0_0/0.45)]"
                    initial={{ opacity: 0, scale: 1.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ type: "spring", stiffness: 380, damping: 24 }}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>

              {live && (
                <div className="absolute inset-x-3 top-3 flex items-center justify-between font-mono text-[11px] text-shell">
                  <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur">
                    <span className={`size-1.5 rounded-full bg-flash ${phase === "shooting" ? "animate-pulse" : ""}`} />
                    {phase === "shooting" && active !== null ? `Frame ${active + 1} of ${SHOTS}` : "Live"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSound((s) => !s)}
                    aria-pressed={sound}
                    className="min-h-8 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur transition-colors hover:bg-black/60"
                  >
                    {sound ? "Sound on" : "Sound off"}
                  </button>
                </div>
              )}
            </div>
          }
        />
      </div>

      {/* Controls and the strip as it fills */}
      <div className="flex flex-col gap-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-flash">
            {mode === "host" ? "Your half · left side" : "Your half · right side"}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={phase === "starting" || phase === "blocked" ? "idle" : phase === "sending" ? "review" : phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.2, 0.9, 0.1, 1] }}
            >
              <h1 className="mt-3 font-display text-[clamp(32px,3.6vw,46px)] font-extrabold leading-[1] tracking-[-0.04em]">
                {phase === "review" || phase === "sending"
                  ? "Keep these three?"
                  : phase === "shooting"
                    ? "Hold that pose."
                    : mode === "host"
                      ? "Shoot your half of the strip."
                      : "Your turn. Fill the right side."}
              </h1>
              <p className="mt-3 max-w-[420px] text-[16px] leading-[1.55] text-ink-2">
                {phase === "review" || phase === "sending"
                  ? "Redo any single frame from its corner, or reshoot all three. Nothing is sent until you say so."
                  : phase === "shooting"
                    ? "A 3-2-1 before every frame. The screen flashes white to light your face."
                    : mode === "host"
                      ? "Three frames, a countdown before each. You can redo them as often as you like before you send the link."
                      : "They already shot the left side. Take your three frames and the strip prints for both of you."}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {phase === "ready" && (
            <Button onClick={() => shoot([0, 1, 2])} className="min-w-[180px]">
              Start the countdown
            </Button>
          )}
          {phase === "shooting" && (
            <Button variant="ghost" onClick={cancel}>
              Stop shooting
            </Button>
          )}
          {(phase === "review" || phase === "sending") && (
            <>
              <Button onClick={submit} disabled={phase === "sending"} className="min-w-[200px]">
                {phase === "sending"
                  ? mode === "host"
                    ? "Saving your half…"
                    : "Printing…"
                  : mode === "host"
                    ? "Use these and get the link"
                    : "Print our strip"}
              </Button>
              <Button variant="ghost" onClick={retakeAll} disabled={phase === "sending"}>
                Reshoot all three
              </Button>
            </>
          )}
          {!lockedFilter && phase !== "shooting" && phase !== "sending" && (
            <FilterSwitch value={filter} onChange={setFilter} />
          )}
        </div>
        {error && (
          <p role="alert" className="-mt-4 text-[14px] text-flash-deep">
            {error}
          </p>
        )}

        <div className="flex justify-center rounded-[28px] bg-paper-2/50 px-6 py-10 ring-1 ring-line lg:justify-start lg:bg-transparent lg:p-0 lg:ring-0">
          <StripView
            left={left}
            right={right}
            width="min(72vw, 300px)"
            mono={filter === "mono"}
            activeCell={active !== null ? { side: mySide, index: active } : null}
            stamp={<span className="opacity-60">prints when both halves are in</span>}
            renderOverlay={(side, i) =>
              side === mySide && phase === "review" && frames[i] ? (
                <button
                  type="button"
                  onClick={() => shoot([i])}
                  className="absolute bottom-1.5 right-1.5 min-h-7 rounded-full bg-black/55 px-2 py-0.5 font-mono text-[10px] text-shell backdrop-blur transition-[background-color,transform] hover:scale-105 hover:bg-flash focus-visible:outline-2 focus-visible:outline-shell"
                  aria-label={`Redo frame ${i + 1}`}
                >
                  Redo
                </button>
              ) : null
            }
          />
        </div>
      </div>

      <div ref={flash} aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-white opacity-0" />
    </div>
  );
}

function FilterSwitch({ value, onChange }: { value: StripFilter; onChange: (f: StripFilter) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Film"
      className="relative flex h-12 items-center rounded-full bg-paper-2 p-1 ring-1 ring-line"
    >
      {(["mono", "color"] as const).map((f) => (
        <button
          key={f}
          type="button"
          role="radio"
          aria-checked={value === f}
          onClick={() => onChange(f)}
          className="relative z-10 h-full rounded-full px-4 text-[14px] font-medium text-ink transition-colors"
        >
          {value === f && (
            <motion.span
              layoutId="film"
              className="absolute inset-0 -z-10 rounded-full bg-shell shadow-[0_2px_6px_-2px_rgb(0_0_0/0.2)]"
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
            />
          )}
          {f === "mono" ? "Black & white" : "Colour"}
        </button>
      ))}
    </div>
  );
}
