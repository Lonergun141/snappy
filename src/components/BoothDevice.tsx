import type { ReactNode, Ref } from "react";

export type LightState = "off" | "on" | "flash";

/**
 * The booth itself: shell, two soft lights, a face (lens or live viewfinder), and the print slot.
 * Whatever is passed as `belowSlot` hangs from the slot's centre line; anything translated
 * upward inside it stays hidden "in the machine", so a strip can be fed out of the slot.
 */
export function BoothDevice({
  face,
  lights = "on",
  belowSlot,
  compact = false,
  className = "",
}: {
  face: ReactNode;
  lights?: LightState;
  lightRefs?: [Ref<HTMLDivElement>, Ref<HTMLDivElement>];
  belowSlot?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  const slot = (
    <div className={`relative mx-auto ${compact ? "mt-[6%] w-[46%]" : "w-[62%]"}`}>
      <div className={`booth-slot rounded-[6px] ${compact ? "h-3" : "h-[clamp(10px,3.2cqw,15px)]"}`} />
      {belowSlot && (
        <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 overflow-hidden px-8 pb-12">{belowSlot}</div>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className={`relative [container-type:inline-size] ${className}`}>
        <div className="booth-shell relative rounded-[clamp(28px,6cqw,48px)] px-[6%] pt-[7%] pb-[9%]">
          <div className="flex items-stretch justify-between gap-[4%]">
            <div data-state={lights} className="booth-light w-[5.5%] shrink-0 rounded-[14px]" />
            <div className="flex min-w-0 flex-1 items-center justify-center">{face}</div>
            <div data-state={lights} className="booth-light w-[5.5%] shrink-0 rounded-[14px]" />
          </div>
          {slot}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative [container-type:inline-size] ${className}`}>
      <div className="booth-shell relative flex aspect-[0.76] flex-col rounded-[13cqw] px-[11%] pt-[15%]">
        <div className="flex items-center justify-between">
          <div data-state={lights} className="booth-light aspect-[0.36] w-[12%] rounded-[3.2cqw]" />
          <div className="flex w-[46%] items-center justify-center">{face}</div>
          <div data-state={lights} className="booth-light aspect-[0.36] w-[12%] rounded-[3.2cqw]" />
        </div>
        <div className="mt-[17%]">{slot}</div>
      </div>
    </div>
  );
}

export function Lens({ className = "" }: { className?: string }) {
  return (
    <div className={`lens relative aspect-square w-full rounded-full ${className}`}>
      <div className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle_at_40%_35%,#5a6e93,#141a26_55%,#05070a)] transition-transform duration-500 ease-[var(--ease-snap)] group-hover:scale-90" />
      <div className="absolute left-[30%] top-[24%] size-[12%] rounded-full bg-white/50 blur-[1px]" />
    </div>
  );
}
