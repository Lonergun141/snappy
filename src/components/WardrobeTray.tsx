"use client";

import { ART, BARE, type EyesId, type ExtraId, type HatId, type Wardrobe } from "@/lib/render";

type Item =
  | { kind: "soft"; id: "soft"; label: string }
  | { kind: "hat"; id: HatId; label: string }
  | { kind: "eyes"; id: EyesId; label: string }
  | { kind: "extra"; id: ExtraId; label: string };

const groups: Item[][] = [
  [{ kind: "soft", id: "soft", label: "Soft focus" }],
  [
    { kind: "hat", id: "bowler", label: "Bowler" },
    { kind: "hat", id: "beret", label: "Beret" },
    { kind: "hat", id: "crown", label: "Flowers" },
  ],
  [
    { kind: "eyes", id: "specs", label: "Shades" },
    { kind: "eyes", id: "hearts", label: "Hearts" },
  ],
  [
    { kind: "extra", id: "moustache", label: "Moustache" },
    { kind: "extra", id: "blush", label: "Blush" },
  ],
];

function isOn(w: Wardrobe, item: Item) {
  if (item.kind === "soft") return w.soft;
  return w[item.kind] === item.id;
}

function toggle(w: Wardrobe, item: Item): Wardrobe {
  if (item.kind === "soft") return { ...w, soft: !w.soft };
  const on = w[item.kind] === item.id;
  return { ...w, [item.kind]: on ? null : item.id };
}

function Glyph({ item }: { item: Item }) {
  if (item.kind === "soft") {
    return (
      <svg viewBox="0 0 40 40" className="h-8" aria-hidden>
        <circle cx="20" cy="20" r="15" fill="#f7d6d2" opacity=".7" />
        <circle cx="20" cy="20" r="10" fill="#fbf3e6" stroke="#5c1f2b" strokeWidth="1.6" />
        <path d="M20 4v4M20 32v4M4 20h4M32 20h4M8.7 8.7l2.8 2.8M28.5 28.5l2.8 2.8M8.7 31.3l2.8-2.8M28.5 11.5l2.8-2.8" stroke="#5c1f2b" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (item.id === "blush") {
    return (
      <svg viewBox="0 0 40 40" className="h-8" aria-hidden>
        <ellipse cx="20" cy="21" rx="13" ry="15" fill="#f3d3bd" stroke="#5c1f2b" strokeWidth="1.6" />
        <circle cx="13" cy="25" r="4" fill="#f26e8c" opacity=".55" />
        <circle cx="27" cy="25" r="4" fill="#f26e8c" opacity=".55" />
        <circle cx="15" cy="19" r="1.3" fill="#5c1f2b" />
        <circle cx="25" cy="19" r="1.3" fill="#5c1f2b" />
      </svg>
    );
  }
  const a = ART[item.id];
  return (
    <svg viewBox={`0 0 ${a.w} ${a.h}`} className="h-7 w-[46px]" aria-hidden dangerouslySetInnerHTML={{ __html: a.svg }} />
  );
}

/** The booth's wardrobe: props and soft focus, one per kind, worn live and printed into the frames. */
export function WardrobeTray({
  value,
  onChange,
  disabled,
  status,
}: {
  value: Wardrobe;
  onChange: (update: (w: Wardrobe) => Wardrobe) => void;
  disabled?: boolean;
  status?: string;
}) {
  const dressed = !!(value.hat || value.eyes || value.extra || value.soft);
  return (
    <section aria-labelledby="wardrobe-title" className="mt-6 w-full max-w-[640px]">
      <h2 id="wardrobe-title" className="title-card text-[13px] tracking-[0.24em]">
        Wardrobe
      </h2>
      <div className="perf-rule mx-auto mt-2 w-20" />
      <div className="-mx-4 mt-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div className="mx-auto flex w-max items-start gap-2 sm:flex-wrap sm:justify-center">
          {groups.map((group, gi) => (
            <div key={gi} className="flex items-start gap-2">
              {gi > 0 && <span aria-hidden className="mx-1 mt-3 h-12 w-px self-start bg-ink/25" />}
              {group.map((item) => {
                const on = isOn(value, item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={on}
                    disabled={disabled}
                    onClick={() => onChange((w) => toggle(w, item))}
                    className="group flex w-[64px] flex-col items-center gap-1 disabled:opacity-50"
                  >
                    <span
                      className={`perforated grid size-[60px] place-items-center [--r:3px] transition-[background-color,transform] duration-200 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-active:translate-y-0 ${
                        on
                          ? "bg-mustard shadow-[inset_0_0_0_5px_var(--color-mustard),inset_0_0_0_6.5px_var(--color-ink)]"
                          : "bg-paper shadow-[inset_0_0_0_5px_var(--color-paper),inset_0_0_0_6px_rgb(92_31_43/0.35)]"
                      }`}
                    >
                      <Glyph item={item} />
                    </span>
                    <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.1em]">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <div className="flex items-start gap-2">
            <span aria-hidden className="mx-1 mt-3 h-12 w-px self-start bg-ink/25" />
            <button
              type="button"
              disabled={disabled || !dressed}
              onClick={() => onChange(() => BARE)}
              className="group flex w-[64px] flex-col items-center gap-1 disabled:opacity-40"
            >
              <span className="grid size-[60px] place-items-center text-[22px] leading-none shadow-[inset_0_0_0_1.5px_rgb(92_31_43/0.5)] transition-transform group-hover:-translate-y-0.5">
                <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" stroke="#5c1f2b" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.1em]">Bare</span>
            </button>
          </div>
        </div>
      </div>
      <p className="min-h-5 text-center text-[13px] text-ink-2" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
