import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StripRoom } from "./StripRoom";
import { Footer, Header, NavLink } from "@/components/ui";
import { getStrip } from "@/lib/strips";

export const metadata: Metadata = {
  title: "A letter has arrived · Snappy",
  description: "Someone posted the first half of a photobooth strip for you. Take your three frames and it completes for you both.",
};

export default function StripPage({ params }: PageProps<"/s/[id]">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header left={<NavLink href="/#how" short="How">How it works</NavLink>} right={<NavLink href="/booth" short="New">New strip</NavLink>} />
      <main className="flex-1">
        <Suspense fallback={<RoomLoading />}>
          <Room params={params} />
        </Suspense>
      </main>
      <Footer />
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
      <p className="text-[13px] font-semibold uppercase tracking-[0.24em] text-ink-2">Sorting the post…</p>
    </div>
  );
}
