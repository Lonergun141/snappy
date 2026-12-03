/**
 * Illustrative stand-in portraits for marketing strips (never real customers).
 * Frontal, centred, deadpan: each person faces the lens square on, against a flat
 * striped wall. Three poses: straight face, raised brows, the smallest smile.
 */
const walls = [
  { wall: "#bfd8c4", stripe: "#acc9b2" },
  { wall: "#f0cf86", stripe: "#e6c174" },
  { wall: "#b7d3e1", stripe: "#a3c4d4" },
] as const;

const ink = "#5c1f2b";

export function DemoFrame({ side, pose }: { side: "left" | "right"; pose: 0 | 1 | 2 }) {
  const { wall, stripe } = walls[pose];
  const skin = side === "left" ? "#f3d3bd" : "#e2b393";
  const shade = side === "left" ? "#e6bba0" : "#cf9a78";
  const top = side === "left" ? "#7a2e3a" : "#3f6f8a";
  const hair = side === "left" ? "#2f1a14" : "#8a5a2b";

  return (
    <svg viewBox="0 0 120 90" className="absolute inset-0 size-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect width="120" height="90" fill={wall} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={i * 10 + 4} y="0" width="3" height="90" fill={stripe} />
      ))}
      {/* a small framed picture, dead centre above the head */}
      <rect x="52" y="5" width="16" height="11" fill="#fbf3e6" stroke={ink} strokeWidth="1" />
      <rect x="55" y="8" width="10" height="5" fill={stripe} />

      {/* shoulders */}
      <path d="M22 92 C 24 74, 40 66, 60 66 C 80 66, 96 74, 98 92 Z" fill={top} stroke={ink} strokeWidth="1.2" />
      {side === "left" ? (
        <path d="M51 66 Q 60 72 69 66 L 68 62 L 52 62 Z" fill={top} stroke={ink} strokeWidth="1.2" />
      ) : (
        <>
          <path d="M52 66 L 60 76 L 68 66" fill="#fbf3e6" stroke={ink} strokeWidth="1.2" />
          <path d="M60 76 V 92" stroke={ink} strokeWidth="1" />
        </>
      )}
      <rect x="55" y="54" width="10" height="11" fill={shade} />

      {/* hair behind */}
      {side === "left" && <path d="M43 40 C 42 22, 78 22, 77 40 L 78 58 L 70 58 L 70 44 L 50 44 L 50 58 L 42 58 Z" fill={hair} stroke={ink} strokeWidth="1.2" />}

      {/* face */}
      <ellipse cx="60" cy="41" rx="12.5" ry="15" fill={skin} stroke={ink} strokeWidth="1.2" />
      <ellipse cx="47.6" cy="42" rx="1.8" ry="3" fill={skin} stroke={ink} strokeWidth="1" />
      <ellipse cx="72.4" cy="42" rx="1.8" ry="3" fill={skin} stroke={ink} strokeWidth="1" />

      {/* hair front */}
      {side === "left" ? (
        <path d="M47.5 38 C 47 27, 73 27, 72.5 38 C 70 33, 64 31.5, 60 31.6 C 56 31.5, 50 33, 47.5 38 Z" fill={hair} stroke={ink} strokeWidth="1.2" />
      ) : (
        <path d="M47.6 37 C 47 25, 73.5 25, 72.4 37 C 70 31, 58 30, 52 34 C 50 35, 48.5 36, 47.6 37 Z" fill={hair} stroke={ink} strokeWidth="1.2" />
      )}

      {/* brows */}
      {(() => {
        const lift = pose === 1 ? -1.6 : 0;
        return (
          <>
            <path d={`M51.5 ${36.4 + lift} h6`} stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
            <path d={`M62.5 ${36.4 + lift} h6`} stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          </>
        );
      })()}

      {/* eyes: level, deadpan */}
      <circle cx="54.5" cy="40" r="1.35" fill={ink} />
      <circle cx="65.5" cy="40" r="1.35" fill={ink} />
      {side === "right" && (
        <>
          <circle cx="54.5" cy="40" r="4.2" fill="none" stroke={ink} strokeWidth="1" />
          <circle cx="65.5" cy="40" r="4.2" fill="none" stroke={ink} strokeWidth="1" />
          <path d="M58.7 40 h2.6" stroke={ink} strokeWidth="1" />
        </>
      )}

      {/* nose and mouth */}
      <path d="M60 41.5 v4.2 h-1.6" fill="none" stroke={ink} strokeWidth="1" strokeLinecap="round" />
      {pose === 2 ? (
        <path d="M56 50 Q 60 52.4 64 50" fill="none" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
      ) : (
        <path d="M56.4 50.4 h7.2" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
      )}
    </svg>
  );
}
