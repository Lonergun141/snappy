"use client";

import { useRouter } from "next/navigation";
import { CaptureBooth } from "@/components/CaptureBooth";
import { markHosted } from "@/lib/booth";
import type { Strip } from "@/lib/strips";

export function HostBooth() {
  const router = useRouter();
  return (
    <CaptureBooth
      mode="host"
      onSubmit={async (frames, filter) => {
        const res = await fetch("/api/strips", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ frames, filter }),
        });
        const data = (await res.json().catch(() => ({}))) as Partial<Strip> & { error?: string };
        if (!res.ok || !data.id) throw new Error(data.error ?? "Could not save your half. Try again.");
        markHosted(data.id);
        router.push(`/s/${data.id}`);
      }}
    />
  );
}
