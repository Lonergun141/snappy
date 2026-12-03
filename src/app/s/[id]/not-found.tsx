import { ButtonLink, Header } from "@/components/ui";

export default function StripNotFound() {
  return (
    <div className="grid-paper flex min-h-full flex-1 flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-start justify-center gap-6 px-5 py-24 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-flash">No strip here</p>
        <h1 className="font-display text-[clamp(36px,5vw,56px)] font-extrabold leading-[0.98] tracking-[-0.04em]">
          This link doesn&rsquo;t lead to a strip.
        </h1>
        <p className="text-[16px] leading-[1.55] text-ink-2">
          Check that the whole link was copied, or ask whoever sent it to send it again.
        </p>
        <ButtonLink href="/booth">Start your own strip</ButtonLink>
      </main>
    </div>
  );
}
