"use client";

import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BoothDevice, type LightState } from "./BoothDevice";
import { StripView } from "./StripView";
import { Button, TextAction } from "./ui";
import { beep, grabFrame, inAppBrowserName, shutter, toMono, unlockAudio, wait } from "@/lib/booth";
import type { Particulars, StripFilter } from "@/lib/strips";
import { detectFaces, loadFaceTracker, type Face } from "@/lib/faces";
import { BARE, drawScene, makeBuffers, preloadArt, type Wardrobe } from "@/lib/render";
import { WardrobeTray } from "./WardrobeTray";

type Phase = "idle" | "starting" | "blocked" | "ready" | "shooting" | "review" | "sending";

const noop = () => () => {};
const useInApp = () => useSyncExternalStore(noop, () => inAppBrowserName(navigator.userAgent), () => null);

export function CaptureBooth({
  mode,
  partnerFrames = [],
  partnerName,
  lockedFilter,
  letter,
  onSubmit,
}: {
  mode: "host" | "guest";
  partnerFrames?: string[];
  partnerName?: string | null;
  lockedFilter?: StripFilter;
  /** Shown above the particulars, e.g. the note the first half came with. */
  letter?: ReactNode;
  onSubmit: (frames: string[], filter: StripFilter, who: Particulars) => Promise<void>;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const flash = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const backup = useRef<(string | null)[] | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [filter, setFilter] = useState<StripFilter>(lockedFilter ?? "color");
  const [frames, setFrames] = useState<(string | null)[]>([null, null, null]);
  const [active, setActive] = useState<number | null>(null);
  const [selected, setSelected] = useState(0);
  const [count, setCount] = useState<number | null>(null);
  const [lights, setLights] = useState<LightState>("off");
  const [sound, setSound] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [announce, setAnnounce] = useState("");
  const [fullReshoot, setFullReshoot] = useState(false);
  const [wardrobe, setWardrobe] = useState<Wardrobe>(BARE);
  const [tracker, setTracker] = useState<"idle" | "loading" | "ready" | "failed">("idle");
  const [faceCount, setFaceCount] = useState(0);
  const inApp = useInApp();

  // The viewfinder is drawn, not shown raw: camera, soft focus, then props.
  const preview = useRef<HTMLCanvasElement>(null);
  const faces = useRef<Face[]>([]);
  const wardrobeRef = useRef(wardrobe);
  const trackerRef = useRef<Awaited<ReturnType<typeof loadFaceTracker>> | null>(null);
  useEffect(() => {
    wardrobeRef.current = wardrobe;
  }, [wardrobe]);

  const dressed = !!(wardrobe.hat || wardrobe.eyes || wardrobe.extra || wardrobe.soft);
  const wearingProps = !!(wardrobe.hat || wardrobe.eyes || wardrobe.extra);
  const fitting = wearingProps && (tracker === "idle" || tracker === "loading");
  const live = phase === "ready" || phase === "shooting" || phase === "review" || phase === "sending";
  useEffect(() => {
    if (!(dressed || live) || tracker !== "idle") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- start loading the tracker on first use
    setTracker("loading");
    preloadArt();
    loadFaceTracker()
      .then((t) => {
        trackerRef.current = t;
        setTracker("ready");
      })
      .catch(() => setTracker("failed"));
  }, [dressed, live, tracker]);

  const soundRef = useRef(sound);
  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  const stopCamera = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);
  useEffect(
    () => () => {
      run.current++;
      stopCamera();
    },
    [stopCamera],
  );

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
      setAnnounce("Camera on.");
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
        setAnnounce(n === 3 ? `Frame ${i + 1} of 3. 3` : String(n));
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
      const shot = grabFrame(v, faces.current, wardrobeRef.current); // colour; black and white is applied when posting
      gsap.to(flash.current, { opacity: 0, duration: 0.55, ease: "power2.out" });
      setFrames((f) => f.map((x, j) => (j === i ? shot : x)));
      setSelected(i);
      setAnnounce(`Frame ${i + 1} taken.`);
      await wait(180);
      setLights("on");
      await wait(indices.length > 1 ? 900 : 300);
    }
    if (!alive()) return;
    backup.current = null;
    setFullReshoot(false);
    setActive(null);
    setPhase("review");
    setAnnounce("All three frames taken. Inspect them, then post.");
  }

  const cancel = useCallback(() => {
    run.current++;
    setCount(null);
    setActive(null);
    setLights("on");
    gsap.set(flash.current, { opacity: 0 });
    // Stopping a full reshoot puts the previous three back.
    const restored = backup.current;
    backup.current = null;
    setFullReshoot(false);
    if (restored) setFrames(restored);
    const next = restored ?? frames;
    setPhase(next.every(Boolean) ? "review" : "ready");
    setAnnounce("Stopped.");
  }, [frames]);

  // Clears the frames and waits for Start; the old three are kept until new ones are taken.
  function retakeAll() {
    backup.current = frames;
    setFullReshoot(true);
    setFrames([null, null, null]);
    setSelected(0);
    setPhase("ready");
    setAnnounce("Frames cleared. Press Start the count when you're ready.");
  }

  function keepOld() {
    const restored = backup.current;
    backup.current = null;
    setFullReshoot(false);
    if (restored) setFrames(restored);
    setPhase("review");
    setAnnounce("Your previous frames are back.");
  }

  async function submit() {
    if (!frames.every(Boolean)) return;
    setPhase("sending");
    setError(null);
    try {
      const out = filter === "mono" ? await Promise.all((frames as string[]).map(toMono)) : (frames as string[]);
      await onSubmit(out, filter, { name: name.trim() || null, note: note.trim() || null });
      stopCamera();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not post. Try again.");
      setPhase("review");
    }
  }

  // Space starts the count; Escape stops it. Never while typing.
  const startRef = useRef(() => {});
  useEffect(() => {
    startRef.current = () => {
      if (phase === "ready" && !fitting) void shoot([0, 1, 2]);
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, button, a, [role=radio]")) return;
      if (e.code === "Space") {
        e.preventDefault();
        startRef.current();
      }
      if (e.code === "Escape" && phase === "shooting") cancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, cancel]);


  useEffect(() => {
    if (!live) return;
    const canvas = preview.current;
    const v = video.current;
    if (!canvas || !v) return;
    const ctx = canvas.getContext("2d")!;
    const buf = makeBuffers();
    let raf = 0;
    let seen = -1;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const w = wardrobeRef.current;
      const needFaces = !!(w.hat || w.eyes || w.extra || w.soft) && trackerRef.current;
      faces.current = needFaces ? detectFaces(trackerRef.current!, v) : [];
      if (faces.current.length !== seen) {
        seen = faces.current.length;
        setFaceCount(seen);
      }
      drawScene(ctx, v, faces.current, w, canvas.width, canvas.height, buf);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [live]);
  const reviewing = phase === "review" || phase === "sending";
  const mySide = mode === "host" ? "left" : "right";
  const me = name.trim() || "You";
  const them = partnerName || (mode === "host" ? "Them" : "Them");
  const mine = frames.map(
    (f, i) =>
      f ?? (
        <span key="slot" className="absolute inset-0 grid place-items-center bg-paper">
          <span className="text-[13px] font-semibold tracking-[0.2em] text-ink-2">{["I", "II", "III"][i]}</span>
        </span>
      ),
  );
  const left = mode === "host" ? mine : partnerFrames.length ? partnerFrames : [null, null, null];
  const right = mode === "host" ? [null, null, null] : mine;

  const copy: Record<Phase, { title: string; body: string }> = {
    idle: mode === "host"
      ? { title: "Please be seated.", body: "Turn on the camera. You’ll have three frames, with a count of three before each." }
      : { title: "Your reply, please.", body: `${them === "Them" ? "They have" : `${them} has`} posted the first half. Take your three frames and the strip completes for you both.` },
    starting: { title: "One moment.", body: "Your browser will ask to use the camera." },
    blocked: { title: "The camera is closed.", body: "Your browser said no. Allow the camera for this site in its settings, then try again." },
    ready: fullReshoot
      ? { title: "Look into the lens.", body: "Your old frames are kept until you take new ones. Press Start, or the space bar, when you're ready." }
      : { title: "Look into the lens.", body: "Press Start, or the space bar. A count of three comes before each frame." },
    shooting: { title: "Hold still.", body: "The screen flashes white to light your face." },
    review: { title: "Inspect your frames.", body: "Select a frame to look at it closely, and retake it if you wish. Nothing is posted until you say so." },
    sending: { title: "Posting.", body: "Sealing your half into its envelope." },
  };

  const actions = (
    <>
      {(phase === "idle" || phase === "starting") && (
        <Button onClick={startCamera} disabled={phase === "starting"} className="w-full sm:w-auto">
          {phase === "starting" ? "Opening the camera…" : "Turn on the camera"}
        </Button>
      )}
      {phase === "blocked" && (
        <Button onClick={startCamera} className="w-full sm:w-auto">
          Try the camera again
        </Button>
      )}
      {phase === "ready" && (
        <div className="flex w-full flex-col items-center gap-2 sm:w-auto">
          <Button onClick={() => shoot([0, 1, 2])} disabled={fitting} className="w-full sm:w-auto sm:min-w-[220px]">
            {fitting ? "Fitting the wardrobe…" : "Start the count"}
          </Button>
          {fullReshoot && <TextAction onClick={keepOld}>Keep the old frames</TextAction>}
        </div>
      )}
      {phase === "shooting" && (
        <Button variant="paper" onClick={cancel} className="w-full sm:w-auto">
          {fullReshoot ? "Stop and keep the old frames" : "Stop"}
        </Button>
      )}
      {reviewing && (
        <div className="flex w-full flex-col items-center gap-2 sm:w-auto">
          <div className="flex w-full gap-2 sm:w-auto">
            <Button variant="paper" onClick={() => shoot([selected])} disabled={phase === "sending" || fitting} className="flex-1 px-4 sm:flex-none">
              Retake frame {["I", "II", "III"][selected]}
            </Button>
            <Button onClick={submit} disabled={phase === "sending"} className="flex-1 px-4 sm:flex-none sm:min-w-[200px]">
              {phase === "sending" ? "Posting…" : mode === "host" ? "Post my half" : "Post my reply"}
            </Button>
          </div>
          <TextAction onClick={retakeAll} disabled={phase === "sending"}>
            Retake all three
          </TextAction>
        </div>
      )}
    </>
  );

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pb-40 pt-6 sm:px-8 lg:pb-16">
      <p className="sr-only" aria-live="assertive">
        {announce}
      </p>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)_minmax(0,0.85fr)] lg:gap-10">
        {/* Centre: the booth */}
        <div className="order-1 flex flex-col items-center lg:order-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={phase === "starting" ? "idle" : phase === "sending" ? "review" : phase}
              className="text-center"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="title-card text-[clamp(26px,3.2vw,40px)] leading-[1.05]">{copy[phase].title}</h1>
              <p className="mx-auto mt-3 max-w-[460px] text-[16px] leading-[1.55] text-ink-2">{copy[phase].body}</p>
            </motion.div>
          </AnimatePresence>

          <BoothDevice
            className="mt-7 w-full max-w-[640px]"
            lights={lights}
            placard={mode === "host" ? "The First Half" : "The Second Half"}
            face={
              <div className="relative aspect-[4/3] w-full">
                <video ref={video} playsInline muted aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-0" />
                <canvas
                  ref={preview}
                  width={800}
                  height={600}
                  role="img"
                  aria-label="Live camera preview"
                  className="absolute inset-0 size-full transition-[filter,opacity] duration-500"
                  style={{
                    filter: filter === "mono" ? "grayscale(1) contrast(1.14)" : "contrast(0.92) brightness(1.06) saturate(1.08)",
                    opacity: live ? 1 : 0,
                  }}
                />

                {/* review: one frame held large */}
                <AnimatePresence>
                  {reviewing && frames[selected] && (
                    <motion.img
                      key={frames[selected]!.slice(-40)}
                      src={frames[selected]!}
                      alt={`Your frame ${selected + 1} of 3`}
                      className={`absolute inset-0 size-full object-cover ${filter === "mono" ? "grayscale contrast-[1.14]" : ""}`}
                      initial={{ opacity: 0, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}
                </AnimatePresence>

                {!live && (
                  <div className="absolute inset-0 grid place-items-center bg-paper p-5 text-center">
                    {inApp && phase !== "blocked" ? (
                      <InAppNotice app={inApp} />
                    ) : phase === "blocked" ? (
                      <BlockedNotice />
                    ) : (
                      <svg viewBox="0 0 120 90" className="w-[42%] max-w-[200px] opacity-70" aria-hidden>
                        <circle cx="60" cy="45" r="30" fill="none" stroke="#5c1f2b" strokeWidth="1.5" />
                        <circle cx="60" cy="45" r="22" fill="none" stroke="#5c1f2b" strokeWidth="1" strokeDasharray="2 3" />
                        <path d="M60 8 V82 M18 45 H102" stroke="#5c1f2b" strokeWidth="1" />
                        <circle cx="60" cy="45" r="8" fill="#5c1f2b" />
                      </svg>
                    )}
                  </div>
                )}

                {/* countdown leader */}
                <AnimatePresence>
                  {count !== null && (
                    <motion.div
                      key={count}
                      className="pointer-events-none absolute inset-0 grid place-items-center"
                      initial={{ opacity: 0, scale: 1.15 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="relative grid aspect-square w-[42%] place-items-center rounded-full border-2 border-paper/90 bg-ink/35">
                        <div className="absolute inset-[9%] rounded-full border border-paper/60" />
                        <div className="absolute inset-y-0 left-1/2 w-px bg-paper/50" />
                        <div className="absolute inset-x-0 top-1/2 h-px bg-paper/50" />
                        <span className="relative text-[clamp(64px,12vw,150px)] font-semibold leading-none text-paper">{count}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {live && !reviewing && (fitting || (wearingProps && tracker === "ready" && faceCount === 0) || (wearingProps && tracker === "failed")) && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-3" aria-live="polite">
                    <span className="flex items-center gap-2 bg-paper px-3 py-1.5 text-center text-[12px] font-semibold uppercase tracking-[0.14em] shadow-[inset_0_0_0_1px_var(--color-ink)]">
                      {fitting && <span aria-hidden className="size-2 animate-pulse rounded-full bg-mustard ring-1 ring-ink" />}
                      {fitting
                        ? "Fitting the wardrobe…"
                        : tracker === "failed"
                          ? "Props couldn’t load. Pick one again to retry."
                          : "Looking for your face…"}
                    </span>
                  </div>
                )}

                {live && (
                  <div className="absolute inset-x-2 top-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] sm:inset-x-3 sm:top-3">
                    <span className="bg-paper px-2.5 py-1 shadow-[inset_0_0_0_1px_var(--color-ink)]">
                      {phase === "shooting" && active !== null
                        ? `Frame ${["I", "II", "III"][active]} of III`
                        : reviewing
                          ? `Frame ${["I", "II", "III"][selected]} of III`
                          : "Live"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSound((s) => !s)}
                      aria-pressed={sound}
                      className="min-h-9 bg-paper px-2.5 py-1 shadow-[inset_0_0_0_1px_var(--color-ink)] transition-colors hover:bg-white"
                    >
                      {sound ? "Sound on" : "Sound off"}
                    </button>
                  </div>
                )}
              </div>
            }
          />

          {live && (
            <WardrobeTray
              value={wardrobe}
              onChange={(update) => {
                if (tracker === "failed") setTracker("idle"); // picking again retries the download
                setWardrobe(update);
              }}
              disabled={phase === "shooting" || phase === "sending"}
              status={
                tracker === "loading" && dressed
                  ? "Fetching the wardrobe…"
                  : tracker === "failed" && dressed
                    ? "The wardrobe couldn’t load. Check your connection and pick again."
                    : tracker === "ready" && dressed && faceCount === 0
                      ? "Step into the frame so the props can find you."
                      : ""
              }
            />
          )}

          {error && (
            <p role="alert" className="mt-5 max-w-[460px] bg-paper px-4 py-3 text-center text-[15px] shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
              {error}
            </p>
          )}

          {/* actions: a bar at the bottom of the screen on phones, under the booth on large screens */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-ink bg-post px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 lg:static lg:mt-7 lg:border-0 lg:bg-transparent lg:p-0">
            <div className="mx-auto flex max-w-[520px] justify-center">{actions}</div>
          </div>
          {phase === "ready" && <p className="mt-3 hidden text-[13px] text-ink-2 lg:block">or press the space bar</p>}
        </div>

        {/* Right: the strip */}
        <div className="order-3 flex justify-center lg:order-3 lg:pt-28">
          <StripView
            left={left}
            right={right}
            width="min(72vw, 260px)"
            mono={filter === "mono"}
            names={{ left: mode === "host" ? me : them, right: mode === "host" ? them : me }}
            postmarked={mode === "guest" ? ["left"] : []}
            activeCell={active !== null ? { side: mySide, index: active } : null}
            selectedCell={reviewing ? { side: mySide, index: selected } : null}
            selectable={reviewing && phase !== "sending" ? mySide : undefined}
            onSelect={(_, i) => setSelected(i)}
            stamp="Prints when both halves arrive"
          />
        </div>

        {/* Left: particulars */}
        <div className="order-2 flex justify-center lg:order-1 lg:pt-28">
          <div className="w-full max-w-[340px]">
            {letter}
            <Particulars
              mode={mode}
              filter={filter}
              lockedFilter={lockedFilter}
              onFilter={setFilter}
              name={name}
              note={note}
              onName={setName}
              onNote={setNote}
              disabled={phase === "sending"}
            />
          </div>
        </div>
      </div>

      <div ref={flash} aria-hidden className="pointer-events-none fixed inset-0 z-50 bg-white opacity-0" />
    </div>
  );
}

function Particulars({
  mode,
  filter,
  lockedFilter,
  onFilter,
  name,
  note,
  onName,
  onNote,
  disabled,
}: {
  mode: "host" | "guest";
  filter: StripFilter;
  lockedFilter?: StripFilter;
  onFilter: (f: StripFilter) => void;
  name: string;
  note: string;
  onName: (v: string) => void;
  onNote: (v: string) => void;
  disabled: boolean;
}) {
  return (
    <form className="bg-paper p-1.5 shadow-[0_18px_30px_-24px_rgb(92_31_43/0.6)]" onSubmit={(e) => e.preventDefault()}>
      <fieldset disabled={disabled} className="border-[1.5px] border-ink px-5 pb-6 pt-5">
        <legend className="sr-only">Particulars</legend>
        <h2 className="title-card text-[15px] tracking-[0.22em]">Particulars</h2>
        <div className="perf-rule mx-auto mt-3 w-24" />

        <label className="mt-5 block text-[12px] font-semibold uppercase tracking-[0.18em]" htmlFor="who-name">
          Your first name <span className="font-medium normal-case tracking-normal text-ink-2">(optional)</span>
        </label>
        <input
          id="who-name"
          value={name}
          onChange={(e) => onName(e.target.value)}
          maxLength={24}
          autoComplete="given-name"
          placeholder="e.g. Mia"
          className="mt-1.5 h-11 w-full border-b-[1.5px] border-ink bg-transparent px-1 text-[17px] outline-none focus-visible:bg-white/60"
        />

        <label className="mt-5 block text-[12px] font-semibold uppercase tracking-[0.18em]" htmlFor="who-note">
          {mode === "host" ? "A line for them" : "A line in reply"}{" "}
          <span className="font-medium normal-case tracking-normal text-ink-2">(optional)</span>
        </label>
        <input
          id="who-note"
          value={note}
          onChange={(e) => onNote(e.target.value)}
          maxLength={80}
          placeholder={mode === "host" ? "e.g. Your turn. Wear the hat." : "e.g. I wore the hat."}
          className="mt-1.5 h-11 w-full border-b-[1.5px] border-ink bg-transparent px-1 font-hand text-[22px] outline-none focus-visible:bg-white/60"
        />
        <p className="mt-1 text-right text-[12px] text-ink-2" aria-live="polite">
          {note.length > 60 ? `${80 - note.length} left` : ""}
        </p>

        <div className="mt-4 text-[12px] font-semibold uppercase tracking-[0.18em]" id="film-label">
          Film
        </div>
        {lockedFilter ? (
          <p className="mt-1.5 text-[16px] text-ink-2">
            {lockedFilter === "mono" ? "Black and white" : "Colour"}, to match theirs.
          </p>
        ) : (
          <div role="radiogroup" aria-labelledby="film-label" className="mt-2 grid grid-cols-2 gap-3">
            {(["color", "mono"] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={filter === f}
                onClick={() => onFilter(f)}
                className={`min-h-11 whitespace-nowrap px-3 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                  filter === f ? "bg-ink text-paper" : "bg-transparent shadow-[inset_0_0_0_1.5px_var(--color-ink)] hover:bg-white/60"
                }`}
              >
                {f === "color" ? "Colour" : "B & W"}
              </button>
            ))}
          </div>
        )}
      </fieldset>
    </form>
  );
}

function InAppNotice({ app }: { app: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="max-w-[380px]">
      <p className="text-[15px] font-semibold uppercase tracking-[0.14em]">Opened inside {app}?</p>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-2">
        {app}&rsquo;s built-in browser often can&rsquo;t use the camera. Open this page in Safari or Chrome, or try here first.
      </p>
      <TextAction
        className="mt-1"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
          } catch {
            /* clipboard blocked */
          }
        }}
      >
        {copied ? "Address copied" : "Copy this page’s address"}
      </TextAction>
    </div>
  );
}

function BlockedNotice() {
  return (
    <div className="max-w-[380px]">
      <p className="text-[15px] font-semibold uppercase tracking-[0.14em]">The camera is closed</p>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-2">
        On iPhone: tap <b>aA</b> in the address bar, then Website Settings, then Camera. On Android or a computer: tap the icon
        beside the address, then allow Camera. Opened from a chat app? Open the page in Safari or Chrome.
      </p>
    </div>
  );
}
