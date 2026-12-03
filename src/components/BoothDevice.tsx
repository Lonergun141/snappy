import type { ReactNode } from "react";

export type LightState = "off" | "on" | "flash";

/**
 * The booth, drawn as a symmetrical front elevation: airmail-blue cabinet, two tall lamps,
 * the face (a live viewfinder) dead centre, a brass placard and the print slot beneath.
 */
export function BoothDevice({
  face,
  lights = "on",
  placard = "Portraits · Three Frames",
  className = "",
}: {
  face: ReactNode;
  lights?: LightState;
  placard?: string;
  className?: string;
}) {
  return (
    <div className={`relative [container-type:inline-size] ${className}`}>
      {/* pediment */}
      <div className="mx-auto flex w-[46%] flex-col items-center">
        <div className="h-[2.2cqw] w-full rounded-t-[1cqw] bg-ink" />
      </div>
      <div className="cabinet relative rounded-t-[3cqw] rounded-b-[1.6cqw] px-[3.6cqw] pb-[3cqw] pt-[3cqw]">
        <div className="flex items-stretch justify-between gap-[2.4cqw]">
          <Lamp state={lights} />
          <div className="relative min-w-0 flex-1 overflow-hidden bg-ink shadow-[0_0_0_2px_var(--color-ink),0_0_0_6px_var(--color-paper),0_0_0_7.5px_var(--color-ink)]">
            {face}
          </div>
          <Lamp state={lights} />
        </div>
        <div className="mx-auto mt-[3.2cqw] flex w-[44%] min-w-[170px] items-center justify-center bg-mustard px-3 py-[0.9cqw] text-center text-[clamp(11px,1.6cqw,12px)] font-semibold uppercase tracking-[0.18em] shadow-[inset_0_0_0_1.5px_var(--color-ink),inset_0_0_0_3.5px_var(--color-mustard),inset_0_0_0_4.5px_var(--color-ink)]">
          {placard}
        </div>
        <div className="slot mx-auto mt-[2.6cqw] h-[1.4cqw] min-h-2 w-[30%] rounded-[2px]" />
      </div>
      {/* plinth */}
      <div className="mx-auto h-[1.6cqw] w-[92%] rounded-b-[0.8cqw] bg-ink" />
    </div>
  );
}

function Lamp({ state }: { state: LightState }) {
  return (
    <div className="flex w-[5.5cqw] shrink-0 flex-col items-center justify-center">
      <div data-state={state} className="lamp h-[78%] w-full rounded-full" />
    </div>
  );
}
