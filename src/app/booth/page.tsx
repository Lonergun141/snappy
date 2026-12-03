import type { Metadata } from "next";
import { HostBooth } from "./HostBooth";
import { Header, NavLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Post your half · Snappy",
  description: "Take your three frames, then send the address to the person who takes the other half.",
};

export default function BoothPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header left={<NavLink href="/">Leave</NavLink>} right={<NavLink href="/#how" short="How">How it works</NavLink>} />
      <main className="flex-1">
        <HostBooth />
      </main>
    </div>
  );
}
