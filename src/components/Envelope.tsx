import type { ReactNode, Ref } from "react";
import { Stamp } from "./Postal";

/** The front of an airmail envelope: chevron border, stamp, address. Fills its parent. */
export function EnvelopeFront({ to, from, overlay, bare = false }: { to?: ReactNode; from?: ReactNode; overlay?: ReactNode; bare?: boolean }) {
  return (
    <div className="envelope absolute inset-0 overflow-hidden [container-type:inline-size]">
      <div className="airmail absolute inset-0" />
      <div className="absolute inset-[3.2cqw] bg-paper shadow-[inset_0_0_0_1px_rgb(92_31_43/0.25)]" />
      <svg viewBox="0 0 100 64" preserveAspectRatio="none" className="absolute inset-[3.2cqw] h-[calc(100%-6.4cqw)] w-[calc(100%-6.4cqw)]" aria-hidden>
        <path d="M0 0 L 50 30 L 100 0" fill="none" stroke="rgb(92 31 43 / 0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {!bare && <Stamp className="absolute right-[7cqw] top-[8cqw] h-[17cqw] w-[14cqw]" />}
      <div
        hidden={bare}
        className="absolute left-[7cqw] top-[8.5cqw] text-[clamp(11px,3cqw,13px)] font-semibold uppercase leading-[1.4] tracking-[0.18em]"
      >
        Par avion
        <br />
        <span className="font-medium text-ink-2">By air mail</span>
      </div>
      {overlay}
      <div className="absolute inset-x-[7cqw] bottom-[7cqw] text-center">
        {to && <p className="font-hand text-[clamp(18px,6.2cqw,30px)] font-bold leading-none">{to}</p>}
        {from && <p className="mt-[1.6cqw] text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-2">{from}</p>}
      </div>
    </div>
  );
}

/**
 * An airmail envelope seen from the front, its flap open behind, with whatever is
 * passed as `contents` tucked inside (rendered between the back and the front pocket).
 * Translate the contents upward to draw them out of the envelope.
 */
export function Envelope({
  contents,
  contentsRef,
  flapRef,
  pocketOverlay,
  to,
  from,
  className = "",
}: {
  contents?: ReactNode;
  contentsRef?: Ref<HTMLDivElement>;
  flapRef?: Ref<SVGSVGElement>;
  /** Drawn on the front of the envelope, above the address (e.g. a postmark). */
  pocketOverlay?: ReactNode;
  to?: ReactNode;
  from?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative [container-type:inline-size] ${className}`}>
      {/* back panel and open flap */}
      <div className="absolute inset-x-0 bottom-0 h-[64cqw] bg-paper-2 shadow-[inset_0_0_0_1.5px_var(--color-ink)]" />
      <svg
        ref={flapRef}
        viewBox="0 0 100 34"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-[63.5cqw] h-[21cqw] w-full origin-bottom"
        aria-hidden
      >
        <path d="M0.75 34 L 50 1 L 99.25 34" fill="#f3e6d0" stroke="#5c1f2b" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>

      {/* contents, drawn out upward */}
      <div className="absolute inset-x-0 bottom-[8cqw] flex justify-center">
        <div ref={contentsRef}>{contents}</div>
      </div>

      {/* front pocket */}
      <div className="relative mt-[85cqw] h-[64cqw]">
        <EnvelopeFront to={to} from={from} overlay={pocketOverlay} />
      </div>
    </div>
  );
}

/**
 * The souvenir composition: the strip, large, resting upright on the opened envelope it
 * arrived in. The strip is the focal mass; the envelope is its plinth.
 */
export function PresentedStrip({ strip, to, from }: { strip: ReactNode; to?: ReactNode; from?: ReactNode }) {
  return (
    <div className="relative mx-auto w-[min(92vw,520px,54svh)] [container-type:inline-size]">
      <div className="absolute inset-x-[14%] bottom-0 h-[46cqw]">
        <EnvelopeFront to={to} from={from} bare />
      </div>
      <div className="relative z-10 flex justify-center pb-[30cqw]">{strip}</div>
    </div>
  );
}
