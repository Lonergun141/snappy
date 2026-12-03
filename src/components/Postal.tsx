/** Rubber postmark: a double ring with the bureau's name and a date, plus cancellation waves. */
export function Postmark({ date = "", className = "" }: { date?: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 64" className={className} aria-hidden>
      <g fill="none" stroke="#5c1f2b" strokeWidth="1.6" opacity="0.78">
        <circle cx="32" cy="32" r="27" />
        <circle cx="32" cy="32" r="20.5" strokeWidth="1" />
        {[16, 26, 36, 46].map((y) => (
          <path key={y} d={`M64 ${y} q 7 -5 14 0 t 14 0 t 14 0 t 12 0`} />
        ))}
      </g>
      <defs>
        <path id="pm-arc" d="M 9 32 A 23 23 0 0 1 55 32" />
      </defs>
      <text fontSize="6.6" fontWeight="600" letterSpacing="1.4" fill="#5c1f2b" opacity="0.8" fontFamily="var(--font-jost)">
        <textPath href="#pm-arc" startOffset="50%" textAnchor="middle">
          SNAPPY BUREAU
        </textPath>
      </text>
      <text x="32" y="35" textAnchor="middle" fontSize="7.4" fontWeight="700" letterSpacing="0.6" fill="#5c1f2b" opacity="0.8" fontFamily="var(--font-jost)">
        POSTED
      </text>
      <text x="32" y="44" textAnchor="middle" fontSize="5.4" fontWeight="500" letterSpacing="0.6" fill="#5c1f2b" opacity="0.8" fontFamily="var(--font-jost)">
        {date}
      </text>
    </svg>
  );
}

/** A postage stamp with a perforated edge: a tiny symmetrical booth on mustard. */
export function Stamp({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`stamp-edge bg-paper [--r:3.5px] ${className}`}>
      <div className="relative grid size-full place-items-center bg-mustard ring-1 ring-ink ring-inset">
        <svg viewBox="0 0 40 48" className="h-[70%]" aria-hidden>
          <rect x="8" y="6" width="24" height="32" rx="3" fill="#9cc3d5" stroke="#5c1f2b" strokeWidth="1.4" />
          <rect x="11" y="10" width="3" height="10" rx="1" fill="#fbf3e6" stroke="#5c1f2b" strokeWidth="0.8" />
          <rect x="26" y="10" width="3" height="10" rx="1" fill="#fbf3e6" stroke="#5c1f2b" strokeWidth="0.8" />
          <circle cx="20" cy="16" r="4.4" fill="#5c1f2b" />
          <circle cx="20" cy="16" r="1.8" fill="#9cc3d5" />
          <rect x="13" y="27" width="14" height="2.2" fill="#5c1f2b" />
          <rect x="15" y="29" width="10" height="13" fill="#fbf3e6" stroke="#5c1f2b" strokeWidth="0.8" />
        </svg>
      </div>
    </div>
  );
}
