"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { Postmark } from "./Postal";

type Cell = string | ReactNode | null;
type Side = "left" | "right";

/**
 * The paper strip: two columns (first half, second half) by three rows, stamp at the foot.
 * A cell is an image URL, custom content, or null for a pending (dashed) slot.
 * Committed sides carry a postmark across their column.
 */
export function StripView({
  left,
  right,
  stamp,
  className = "",
  width = 300,
  names = { left: "First half", right: "Second half" },
  postmarked = [],
  postmarkDate = "",
  mono = false,
  activeCell,
  selectedCell,
  onSelect,
  selectable,
}: {
  left: Cell[];
  right: Cell[];
  stamp?: ReactNode;
  className?: string;
  width?: number | string;
  names?: { left: string; right: string };
  postmarked?: Side[];
  postmarkDate?: string;
  /** Preview the black-and-white film on frames still held in colour. */
  mono?: boolean;
  activeCell?: { side: Side; index: number } | null;
  selectedCell?: { side: Side; index: number } | null;
  onSelect?: (side: Side, index: number) => void;
  selectable?: Side;
}) {
  return (
    <figure className={`strip-paper relative select-none p-[5%] pb-0 ${className}`} style={{ width }}>
      <div className="relative grid grid-cols-2 gap-[4%] gap-y-[2.6%]">
        {[0, 1, 2].map((row) =>
          (["left", "right"] as const).map((side) => {
            const cell = (side === "left" ? left : right)[row] ?? null;
            const active = activeCell?.side === side && activeCell.index === row;
            const selected = selectedCell?.side === side && selectedCell.index === row;
            const canSelect = selectable === side && typeof cell === "string" && !!onSelect;
            const alt = `${names[side]}, frame ${row + 1} of 3`;
            const inner = (
              <div className={`absolute inset-0 ${mono ? "grayscale contrast-[1.14]" : ""}`}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {typeof cell === "string" ? (
                    <motion.img
                      key={cell.slice(-48)}
                      src={cell}
                      alt={alt}
                      draggable={false}
                      className="absolute inset-0 size-full object-cover"
                      initial={{ opacity: 0, filter: "brightness(2.2)" }}
                      animate={{ opacity: 1, filter: "brightness(1)" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />
                  ) : cell === null ? (
                    <motion.div key="pending" className="pending absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                  ) : (
                    <motion.div key="node" className="absolute inset-0" role="img" aria-label={alt}>
                      {cell}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
            const ring = active || selected ? <span aria-hidden className="pointer-events-none absolute inset-[3px] z-10 shadow-[inset_0_0_0_2.5px_var(--color-ink),inset_0_0_0_4.5px_var(--color-mustard)]" /> : null;
            return canSelect ? (
              <button
                key={`${side}-${row}`}
                type="button"
                onClick={() => onSelect(side, row)}
                aria-pressed={selected}
                aria-label={`Look at frame ${row + 1}`}
                className="perforated relative aspect-[4/3] overflow-hidden bg-paper-2 [--r:3px] transition-transform duration-300 ease-[var(--ease-out-expo)] hover:scale-[1.03]"
              >
                {inner}
                {ring}
              </button>
            ) : (
              <div key={`${side}-${row}`} className="perforated relative aspect-[4/3] overflow-hidden bg-paper-2 [--r:3px]">
                {inner}
                {ring}
              </div>
            );
          }),
        )}
        {postmarked.map((side) => (
          <Postmark
            key={side}
            date={postmarkDate}
            className={`pointer-events-none absolute top-[-9%] z-20 w-[48%] ${side === "left" ? "left-[-14%] -rotate-[14deg]" : "right-[-30%] rotate-[14deg]"}`}
          />
        ))}
      </div>
      <figcaption className="flex min-h-[2.6em] items-center justify-center px-1 pb-[5.5%] pt-[5%] text-center text-[11px] font-medium uppercase leading-tight tracking-[0.16em] text-ink-2">
        {stamp}
      </figcaption>
    </figure>
  );
}
