"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

type Cell = string | ReactNode | null;

/**
 * The paper strip: two columns (you, them) by three rows, date stamp at the foot.
 * A cell is an image URL, custom content, or null for an empty, waiting slot.
 */
export function StripView({
  left,
  right,
  stamp,
  className = "",
  width = 300,
  renderOverlay,
  activeCell,
  mono = false,
}: {
  left: Cell[];
  right: Cell[];
  stamp?: ReactNode;
  className?: string;
  width?: number | string;
  renderOverlay?: (side: "left" | "right", index: number) => ReactNode;
  activeCell?: { side: "left" | "right"; index: number } | null;
  /** Preview the black-and-white film on frames still held in colour. */
  mono?: boolean;
}) {
  return (
    <div
      className={`strip-paper relative select-none rounded-[3px] p-[5%] pb-0 ${className}`}
      style={{ width }}
    >
      <div className="grid grid-cols-2 gap-[3.5%] gap-y-[2.4%]">
        {[0, 1, 2].map((row) =>
          (["left", "right"] as const).map((side) => {
            const cell = (side === "left" ? left : right)[row] ?? null;
            const active = activeCell?.side === side && activeCell.index === row;
            return (
              <div
                key={`${side}-${row}`}
                className={`grain relative aspect-[4/3] overflow-hidden bg-ink transition-shadow duration-300 ${
                  active ? "shadow-[0_0_0_2px_var(--color-flash)]" : ""
                }`}
              >
                <div className={`absolute inset-0 ${mono ? "grayscale contrast-[1.14]" : ""}`}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {typeof cell === "string" ? (
                    <motion.img
                      key={cell.slice(-48)}
                      src={cell}
                      alt=""
                      draggable={false}
                      className="absolute inset-0 size-full object-cover"
                      initial={{ opacity: 0, filter: "brightness(2.4) blur(4px)" }}
                      animate={{ opacity: 1, filter: "brightness(1) blur(0px)" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9, ease: [0.2, 0.9, 0.1, 1] }}
                    />
                  ) : cell === null ? (
                    <motion.div
                      key="empty"
                      className="slot-shimmer absolute inset-0"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  ) : (
                    <motion.div key="node" className="absolute inset-0">
                      {cell}
                    </motion.div>
                  )}
                </AnimatePresence>
                </div>
                {renderOverlay?.(side, row)}
              </div>
            );
          }),
        )}
      </div>
      <div className="flex items-center justify-center pb-[7%] pt-[6%] font-mono text-[11px] leading-none tracking-wide text-muted">
        {stamp}
      </div>
    </div>
  );
}
