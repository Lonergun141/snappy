import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StripRoom } from "./StripRoom";
import { ButtonLink, Header } from "@/components/ui";
import { getStrip } from "@/lib/strips";

export const metadata: Metadata = {
  title: "Half a strip is waiting for you · Snappy",
  description: "Someone shot their half of a photobooth strip. Shoot yours and it prints for both of you.",
};

export default function StripPage({ params }: PageProps<"/s/[id]">) {
  return (
    <div className="grid-paper flex min-h-full flex-1 flex-col">
      <Header
        action={
          <ButtonLink href="/booth" variant="ghost" className="min-h-11 px-5 text-[14px]">
            Start a new strip
          </ButtonLink>
        }
      />
      <main className="flex-1">
        <Suspense fallback={<RoomLoading />}>
          <Room params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Room({ params }: { params: PageProps<"/s/[id]">["params"] }) {
  const { id } = await params;
  const strip = await getStrip(id);
  if (!strip) notFound();
  return <StripRoom initial={strip} />;
}

function RoomLoading() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em] text-muted">
        <span className="size-2 animate-pulse rounded-full bg-flash" />
        Finding your strip
      </div>
    </div>
  );
}
