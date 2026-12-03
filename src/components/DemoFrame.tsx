/**
 * Illustrated stand-in frames for the landing strip: two people, three poses
 * (lean in, blow a kiss, laugh), drawn in the strip's black and white.
 * The right-hand person is mirrored so both lean toward the gutter between them.
 */
export function DemoFrame({ side, pose }: { side: "left" | "right"; pose: 0 | 1 | 2 }) {
  const skin = side === "left" ? "#d9d3c9" : "#c9c2b6";
  const shade = side === "left" ? "#b9b2a7" : "#aaa397";
  const top = side === "left" ? "#2b2926" : "#3d3a35";
  const hair = "#191816";
  const lean = pose === 0 ? 9 : pose === 1 ? 3 : -2;
  const tilt = pose === 0 ? 10 : pose === 1 ? 4 : -7;
  const id = `bg-${side}-${pose}`;

  return (
    <svg viewBox="0 0 160 120" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id={id} cx="0.5" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#5b5751" />
          <stop offset="0.6" stopColor="#262421" />
          <stop offset="1" stopColor="#100f0e" />
        </radialGradient>
      </defs>
      <rect width="160" height="120" fill={`url(#${id})`} />
      <g transform={side === "right" ? "translate(160 0) scale(-1 1)" : undefined}>
        <g transform={`translate(${lean - 6} ${pose === 2 ? 2 : 4})`}>
          {/* shoulders */}
          <path d="M34 124 C 36 98, 56 88, 80 88 C 104 88, 124 98, 126 124 Z" fill={top} />
          {side === "left" ? (
            <path d="M68 88 L 80 102 L 92 88" fill="none" stroke="#1a1917" strokeWidth="2.5" />
          ) : (
            <path d="M66 89 Q 80 99 94 89" fill="none" stroke={shade} strokeWidth="2.5" opacity="0.7" />
          )}
          <path d="M72 72 h16 v14 q -8 6 -16 0 Z" fill={shade} />

          <g transform={`rotate(${tilt} 80 60)`}>
            {side === "right" && (
              // long hair behind the head
              <path d="M60 52 C 58 26, 102 26, 100 52 C 102 70, 104 84, 98 90 C 94 78, 90 70, 88 66 L 72 66 C 70 70, 66 78, 62 90 C 56 84, 58 70, 60 52 Z" fill={hair} />
            )}
            <ellipse cx="62.5" cy="58" rx="3" ry="4.5" fill={shade} />
            <ellipse cx="97.5" cy="58" rx="3" ry="4.5" fill={shade} />
            <ellipse cx="80" cy="56" rx="17" ry="20" fill={skin} />
            {side === "left" ? (
              // short hair with a little quiff
              <path d="M62 52 C 60 34, 72 30, 82 31 C 92 30, 101 37, 98 52 C 96 44, 90 41, 84 42 C 76 39, 68 43, 62 52 Z" fill={hair} />
            ) : (
              <path d="M63 50 C 64 36, 96 34, 97 50 C 90 42, 84 40, 78 44 C 72 40, 66 44, 63 50 Z" fill={hair} />
            )}

            {/* faces */}
            {pose === 0 && (
              <>
                <path d="M70.5 57 q3.5 -3.2 7 0" fill="none" stroke={hair} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M83 57 q3.5 -3.2 7 0" fill="none" stroke={hair} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M73 64.5 q7 6.5 14 0" fill="none" stroke={hair} strokeWidth="1.7" strokeLinecap="round" />
                <ellipse cx="69" cy="63.5" rx="3.2" ry="1.8" fill="#000" opacity="0.08" />
                <ellipse cx="91" cy="63.5" rx="3.2" ry="1.8" fill="#000" opacity="0.08" />
              </>
            )}
            {pose === 1 && (
              <>
                <circle cx="73.5" cy="56" r="1.8" fill={hair} />
                <path d="M84 57 q3.5 -3 7 0" fill="none" stroke={hair} strokeWidth="1.7" strokeLinecap="round" />
                <ellipse cx="80.5" cy="66.5" rx="2.6" ry="3.2" fill="#2e2724" />
              </>
            )}
            {pose === 2 && (
              <>
                <path d="M70.5 56 q3.5 -3.6 7 0" fill="none" stroke={hair} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M83 56 q3.5 -3.6 7 0" fill="none" stroke={hair} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M71.5 63 q8.5 13 17 0 Z" fill="#231f1d" />
                <path d="M73.5 63.6 q6.5 2.6 13 0" fill="none" stroke="#efe9df" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}
