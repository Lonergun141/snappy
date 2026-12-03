import { ButtonLink, Footer, Header, NavLink } from "@/components/ui";

export default function StripNotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Header left={<NavLink href="/#how" short="How">How it works</NavLink>} right={<NavLink href="/booth" short="New">New strip</NavLink>} />
      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
        <h1 className="title-card text-[clamp(26px,4vw,44px)] leading-[1.08]">Return to sender</h1>
        <p className="mt-4 max-w-[420px] text-[17px] leading-[1.55] text-ink-2">
          No strip lives at this address. Check that the whole link was copied, or ask whoever sent it to send it again.
        </p>
        <ButtonLink href="/booth" className="mt-8">
          Start your own strip
        </ButtonLink>
      </main>
      <Footer />
    </div>
  );
}
