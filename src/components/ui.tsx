import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

type Variant = "plaque" | "paper";

export function Button({
  variant = "plaque",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button type="button" className={`plaque ${variant === "paper" ? "plaque-paper" : ""} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "plaque",
  className = "",
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link className={`plaque ${variant === "paper" ? "plaque-paper" : ""} ${className}`} {...props}>
      {children}
    </Link>
  );
}

/** A quiet text action in the ink colour, underlined, with a full-size tap target. */
export function TextAction({
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center px-2 text-[15px] font-medium tracking-[0.02em] underline decoration-ink/40 underline-offset-[0.25em] transition-colors hover:decoration-ink disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** The bureau's emblem: a postmark ring around a lens. */
export function Emblem({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="21.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="1.6 2.2" />
      <circle cx="24" cy="24" r="9" fill="#5c1f2b" />
      <circle cx="24" cy="24" r="4.2" fill="#9cc3d5" />
      <circle cx="22.4" cy="22.2" r="1.3" fill="#fbf3e6" />
      <path d="M8 24h4M36 24h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Snappy, home" className={`group inline-flex min-h-11 flex-col items-center justify-center ${className}`}>
      <span className="flex items-center gap-2.5 text-[22px] font-bold uppercase leading-none tracking-[0.28em] sm:text-[24px]">
        <Emblem className="size-7 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-[24deg]" />
        <span className="-mr-[0.28em]">Snappy</span>
      </span>
      <span className="mt-1 text-[11px] font-medium uppercase leading-none tracking-[0.24em] text-ink-2">
        Correspondence Bureau
      </span>
    </Link>
  );
}

/** Symmetric header: a link on each side of the centred wordmark. */
export function Header({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <header className="relative z-30 mx-auto w-full max-w-[1200px] px-4 pt-4 sm:px-8 sm:pt-6">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex justify-start">{left}</div>
        <Wordmark />
        <div className="flex justify-end">{right}</div>
      </div>
      <div className="perf-rule mt-4 sm:mt-5" />
    </header>
  );
}

export function NavLink({ href, short, children }: { href: string; short?: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center text-[12px] font-semibold uppercase tracking-[0.18em] underline decoration-transparent underline-offset-[0.4em] transition-colors hover:decoration-ink sm:text-[13px]"
    >
      {short ? (
        <>
          <span className="sm:hidden">{short}</span>
          <span className="hidden sm:inline">{children}</span>
        </>
      ) : (
        children
      )}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1200px] px-4 pb-10 pt-4 text-center sm:px-8">
      <div className="perf-rule" />
      <p className="mx-auto mt-6 max-w-[520px] text-[14px] leading-[1.6] text-ink-2">
        Anyone holding a strip&rsquo;s address can see it. Send it only to the person it&rsquo;s for.
      </p>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-2">
        The Snappy Correspondence Bureau
      </p>
    </footer>
  );
}
