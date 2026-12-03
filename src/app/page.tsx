import { HeroBooth } from "@/components/HeroBooth";
import { HowItWorks } from "@/components/HowItWorks";
import { ButtonLink, Header, Wordmark } from "@/components/ui";

export default function Home() {
  return (
    <div className="grid-paper flex min-h-full flex-1 flex-col overflow-x-clip">
      <Header
        action={
          <ButtonLink href="/booth" variant="ghost" className="min-h-11 px-5 text-[14px]">
            Start a strip
          </ButtonLink>
        }
      />

      <main className="flex-1">
        <section className="mx-auto grid min-h-[calc(100svh-84px)] w-full max-w-[1240px] items-center gap-14 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pt-0">
          <div className="relative z-10 max-w-[620px]">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-shell/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-2 ring-1 ring-line backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-flash" />
              Photobooth for two places
            </p>
            <h1 className="font-display text-[clamp(44px,5.4vw,78px)] font-extrabold leading-[0.93] tracking-[-0.045em] text-ink">
              One strip.
              <br />
              Two people.
              <br />
              <span className="text-ink/35">No waiting room.</span>
            </h1>
            <p className="mt-7 max-w-[440px] text-[17px] leading-[1.55] text-ink-2">
              Shoot your three frames now and send the link. They shoot theirs whenever they&rsquo;re free, from
              wherever they are, and the finished strip prints for both of you.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/booth" className="sm:min-w-[200px]">
                Start your strip
                <Arrow />
              </ButtonLink>
              <ButtonLink href="#how" variant="ghost">
                See how it works
              </ButtonLink>
            </div>
            <dl className="mt-12 grid max-w-[440px] grid-cols-3 border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              <div>
                <dt className="sr-only">Frames</dt>
                <dd>
                  <span className="block font-display text-[26px] normal-case tracking-[-0.03em] text-ink">3 + 3</span>
                  frames
                </dd>
              </div>
              <div>
                <dt className="sr-only">Retakes</dt>
                <dd>
                  <span className="block font-display text-[26px] normal-case tracking-[-0.03em] text-ink">&infin;</span>
                  retakes
                </dd>
              </div>
              <div>
                <dt className="sr-only">Accounts</dt>
                <dd>
                  <span className="block font-display text-[26px] normal-case tracking-[-0.03em] text-ink">0</span>
                  sign-ups
                </dd>
              </div>
            </dl>
          </div>

          <HeroBooth />
        </section>

        <HowItWorks />

        <section className="bg-ink text-shell">
          <div className="mx-auto flex w-full max-w-[1240px] flex-col items-start justify-between gap-10 px-5 py-24 sm:px-8 md:flex-row md:items-end md:py-32">
            <h2 className="max-w-[720px] font-display text-[clamp(38px,5.4vw,72px)] font-extrabold leading-[0.95] tracking-[-0.045em]">
              Your half takes about twenty seconds.
              <span className="text-shell/40"> Theirs can wait for the weekend.</span>
            </h2>
            <ButtonLink href="/booth" className="shrink-0">
              Step into the booth
              <Arrow />
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-shell/55">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-4 border-t border-shell/10 px-5 py-8 text-[13px] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Wordmark className="text-shell! [&>span]:bg-shell/10" />
          <p>Anyone with a strip&rsquo;s link can see it, so send it to the person it&rsquo;s for.</p>
        </div>
      </footer>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">
      <path d="M3 8h9m0 0L8.5 4.5M12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
