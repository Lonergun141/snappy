import { HeroPost } from "@/components/HeroPost";
import { ButtonLink, Footer, Header, NavLink } from "@/components/ui";

const particulars: [string, string][] = [
  ["Frames", "Three each, side by side, top to bottom."],
  ["Retakes", "As many as you like before you post."],
  ["Film", "Colour or black and white. The reply matches yours."],
  ["Membership", "None. A camera and a link will do."],
  ["Privacy", "Anyone holding a strip’s address can see it."],
  ["Keeping", "Either of you can save the finished strip as an image."],
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col overflow-x-clip">
      <Header left={<NavLink href="#how" short="How">How it works</NavLink>} right={<NavLink href="/booth" short="Begin">Post your half</NavLink>} />

      <main className="flex-1">
        {/* The thesis: one envelope, dead centre, the headline split either side of it */}
        <section className="mx-auto flex min-h-[calc(100svh-96px)] w-full max-w-[1200px] flex-col items-center justify-center px-4 pb-12 pt-4 sm:px-8 sm:pt-6">
          <h1 className="sr-only">One photobooth strip, sent in two halves.</h1>
          <div className="grid w-full grid-cols-1 items-center gap-y-4 sm:gap-y-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-14">
            <div aria-hidden className="text-center lg:text-right">
              <p className="text-[clamp(34px,3.9vw,58px)] font-semibold uppercase leading-[0.95] tracking-[0.04em]">
                One strip,
                <span className="lg:hidden"> two halves.</span>
              </p>
              <p className="mt-4 hidden whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.16em] text-ink-2 lg:block">
                Yours · posted today
              </p>
            </div>
            <HeroPost />
            <div aria-hidden className="hidden text-left lg:block">
              <p className="text-[clamp(34px,3.9vw,58px)] font-semibold uppercase leading-[0.95] tracking-[0.04em]">
                Two halves.
              </p>
              <p className="mt-4 whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.16em] text-ink-2">
                Theirs · whenever they like
              </p>
            </div>
          </div>
          <p className="mx-auto mt-5 max-w-[440px] text-center text-[16px] leading-[1.5] text-ink-2 sm:mt-8 sm:text-[17px] sm:leading-[1.55] lg:hidden">
            <span className="sm:hidden">A photobooth for two places. You post three frames now; they post theirs later.</span>
            <span className="hidden sm:inline">
              A photobooth for two people in two places. You post your three frames now, they post theirs whenever they
              like, and the finished strip comes back to both of you.
            </span>
          </p>
          <ButtonLink href="/booth" className="mt-5 sm:mt-6 lg:mt-7">
            Post your half
          </ButtonLink>
        </section>

        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
          <div className="perf-rule" />
        </div>

        {/* How it works, as the bureau's timetable */}
        <section id="how" className="mx-auto w-full max-w-[1200px] scroll-mt-4 px-4 py-24 sm:px-8 md:py-32">
          <h2 className="title-card mx-auto max-w-[720px] text-[clamp(26px,3.4vw,44px)] leading-[1.1]">
            In which the post is explained
          </h2>
          <div className="double-rule mx-auto mt-6 w-24 text-ink" />

          {/* A postal timetable: three services, read top to bottom */}
          <div className="mx-auto mt-14 max-w-[820px]">
            <div aria-hidden className="hidden grid-cols-[72px_1fr_150px] gap-6 pb-3 text-[12px] font-semibold uppercase tracking-[0.22em] text-ink-2 sm:grid">
              <span>No.</span>
              <span>Service</span>
              <span className="text-right">Departs</span>
            </div>
            <ol>
              {[
                { n: "I", title: "You post your half", body: "Three frames, a count of three before each, retakes until you’re satisfied.", when: "Today" },
                { n: "II", title: "The address travels", body: "You receive one link. Send it by text, by chat, by whatever you like.", when: "Any time" },
                { n: "III", title: "They reply, it prints", body: "They take their three on their own phone, and the strip completes for you both.", when: "When they’re free" },
              ].map((s) => (
                <li key={s.n} className="double-rule grid grid-cols-[56px_1fr] gap-x-4 gap-y-1 py-6 sm:grid-cols-[72px_1fr_150px] sm:gap-6">
                  <span aria-hidden className="row-span-2 text-[34px] font-semibold leading-none tracking-[0.04em] sm:row-span-1 sm:text-[40px]">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="text-[16px] font-semibold uppercase tracking-[0.16em]">{s.title}</h3>
                    <p className="mt-1.5 max-w-[460px] text-[16px] leading-[1.55] text-ink-2">{s.body}</p>
                  </div>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink-2 sm:pt-1 sm:text-right">{s.when}</span>
                </li>
              ))}
            </ol>
            <div className="double-rule" />
          </div>
        </section>

        {/* The regulations: an official notice, framed and centred */}
        <section className="mx-auto w-full max-w-[1200px] px-4 pb-24 sm:px-8 md:pb-32">
          <div className="mx-auto max-w-[760px] bg-paper p-2 shadow-[0_24px_40px_-28px_rgb(92_31_43/0.55)]">
            <div className="border-[1.5px] border-ink p-1">
              <div className="border border-ink px-6 py-10 sm:px-12 sm:py-12">
                <h2 className="title-card text-[clamp(20px,2.6vw,28px)] leading-[1.2]">
                  Regulations concerning two-part portraits
                </h2>
                <div className="perf-rule mx-auto mt-6 w-40" />
                <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-[auto_1fr]">
                  {particulars.map(([term, def]) => (
                    <div key={term} className="contents">
                      <dt className="text-[12px] font-semibold uppercase tracking-[0.22em] sm:pt-[3px] sm:text-right">{term}</dt>
                      <dd className="-mt-4 text-[16px] leading-[1.5] text-ink-2 sm:mt-0">{def}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* The close: a title card, framed like the last shot of a picture */}
        <section className="mx-auto w-full max-w-[1200px] px-4 pb-24 sm:px-8 md:pb-32">
          <div className="mx-auto max-w-[860px] border-[1.5px] border-ink p-1.5">
            <div className="flex flex-col items-center border border-ink px-6 py-16 text-center sm:py-20">
              <h2 className="title-card max-w-[640px] text-[clamp(26px,3.6vw,46px)] leading-[1.1]">
                Your half takes about twenty seconds.
              </h2>
              <p className="mt-4 max-w-[420px] text-[17px] text-ink-2">Theirs can wait until the weekend.</p>
              <ButtonLink href="/booth" className="mt-9">
                Post your half
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
