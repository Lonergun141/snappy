import type { Metadata } from "next";
import { HostBooth } from "./HostBooth";
import { Header } from "@/components/ui";

export const metadata: Metadata = {
  title: "Shoot your half · Snappy",
  description: "Take your three frames, then send the link to the person who shoots the other half.",
};

export default function BoothPage() {
  return (
    <div className="grid-paper flex min-h-full flex-1 flex-col">
      <Header />
      <main className="flex-1">
        <HostBooth />
      </main>
    </div>
  );
}
