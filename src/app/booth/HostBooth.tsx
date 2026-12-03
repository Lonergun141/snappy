"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CaptureBooth } from "@/components/CaptureBooth";
import { PostingOverlay } from "@/components/PostingOverlay";
import { markHosted } from "@/lib/booth";
import type { Strip } from "@/lib/strips";

export function HostBooth() {
  const router = useRouter();
  const [posted, setPosted] = useState<Strip | null>(null);

  return (
    <>
      <CaptureBooth
        mode="host"
        onSubmit={async (frames, filter, who) => {
          const res = await fetch("/api/strips", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ frames, filter, ...who }),
          });
          const data = (await res.json().catch(() => ({}))) as Partial<Strip> & { error?: string };
          if (!res.ok || !data.id) throw new Error(data.error ?? "Could not post your half. Try again.");
          markHosted(data.id);
          router.prefetch(`/s/${data.id}`);
          setPosted(data as Strip);
        }}
      />
      {posted && (
        <PostingOverlay
          frames={posted.hostFrames}
          mono={posted.filter === "mono"}
          name={posted.hostName ?? ""}
          date={new Date(posted.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase().replace(",", "")}
          onDone={() => router.push(`/s/${posted.id}`)}
        />
      )}
    </>
  );
}
