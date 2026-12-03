"use client";

import Link from "next/link";
import { motion, type HTMLMotionProps } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

type Variant = "flash" | "ink" | "ghost";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] " +
  "min-h-12 px-6 text-[15px] select-none outline-none transition-colors duration-200 " +
  "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-paper focus-visible:ring-ink " +
  "disabled:pointer-events-none disabled:opacity-45";

const variants: Record<Variant, string> = {
  flash:
    "bg-flash text-shell shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_8px_20px_-8px_rgb(226_65_46/0.7)] hover:bg-flash-deep",
  ink: "bg-ink text-shell hover:bg-ink-2",
  ghost: "bg-transparent text-ink ring-1 ring-inset ring-ink/20 hover:ring-ink/45 hover:bg-ink/[0.03]",
};

const press = {
  whileHover: { y: -1 },
  whileTap: { y: 0, scale: 0.97 },
  transition: { type: "spring" as const, stiffness: 520, damping: 30 },
};

export function Button({
  variant = "flash",
  className = "",
  children,
  ...props
}: HTMLMotionProps<"button"> & { variant?: Variant; children: ReactNode }) {
  return (
    <motion.button {...press} className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </motion.button>
  );
}

export function ButtonLink({
  variant = "flash",
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link
      className={`group ${base} ${variants[variant]} transition-[background-color,box-shadow,transform] duration-200 ease-[var(--ease-snap)] hover:-translate-y-px active:translate-y-0 active:scale-[0.97] ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2 font-display text-[22px] font-extrabold tracking-[-0.04em] text-ink ${className}`}
      aria-label="Snappy home"
    >
      <span
        aria-hidden
        className="relative grid size-7 place-items-center rounded-[9px] bg-ink transition-transform duration-300 ease-[var(--ease-snap)] group-hover:-rotate-6"
      >
        <span className="size-3 rounded-full bg-[radial-gradient(circle_at_35%_35%,#5b6b8a,#0b0d12_70%)] ring-2 ring-shell/80" />
        <span className="absolute right-1 top-1 size-1 rounded-full bg-flash" />
      </span>
      snappy
    </Link>
  );
}

export function Header({ action }: { action?: ReactNode }) {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
      <Wordmark />
      {action}
    </header>
  );
}
