import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CircleCheck, CircleHelp, FileText, ListChecks, Loader, Play, RefreshCw, Search, SlidersHorizontal, SquareCheck } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import BrowserShot from '../components/concept/BrowserShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import StepRail, { RailAside } from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/alphasense-what-the-research-assumed/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 1800],
  s03: [2880, 1800],
  s04: [2880, 3466],
  s05: [2880, 3988],
  s06: [2880, 3594],
  s07: [2880, 3924],
  s08: [2880, 4098],
  s09: [2880, 1800],
};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Generative Search box rebuilt from AlphaSense's article: a question field, Select Docs, All sources, Think Longer and Deep Research buttons, and three sample questions under Get started with Generative Search",
  s01: 'A Deep Research run in progress: the question about European grocery retailers and own-label pricing, a plan with five stages, the reasoning so far, and an Assumed so far panel with three assumed choices and a fourth marked Needs your answer, with an Answer button',
  s02: 'The question opened in the panel: Pellam Foods and Westerby Market have held no earnings call since June, two options, Leave both out and Use their older calls, and a note saying what the run does at 09:30 if nobody answers',
  s03: 'The run after the answer, shrunk to a card with the stage, about 10 minutes left, a line saying the choice was made by a person, Section 1 ready to read and an Open report button',
  s04: 'The finished report with five sections and a 5 assumptions button at the top: each paragraph has a marker in the margin with the number of choices it rests on, and each heading has a line naming them',
  s05: 'The assumptions panel beside the report: five assumptions, each with what the run chose, what else it could have been, why, which sections rest on it and a Change button',
  s06: 'Changing the period: three readings to choose from with Q3 and Q4 2026 selected, what changing it costs, 2 of 5 sections, about 6 minutes against about 22, and Re-run 2 sections and Cancel buttons',
  s07: 'The report while two sections re-run: sections 2 and 5 marked as updating, the other three marked Unchanged, and a banner saying how many sections are re-running',
  s08: 'The report after the re-run: sections 2 and 5 carry the time they were updated and a way to compare each with what it said before',
  s09: 'A finished run for a question that named the company, the call and the topic, with an Assumptions panel saying Nothing assumed in one line',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'A run in progress.', body: 'While the run works, a panel beside the plan lists each assumption as it is made. The panel is called "Assumed so far". Three assumptions are marked "Assumed": the period, the six companies to compare and the sources. A fourth is marked "Needs your answer".', ids: ['s01'] },
  { title: 'The question.', body: 'Imogen opens the fourth. Two of the six companies, Pellam Foods and Westerby Market, have held no earnings call since June. She can leave both out or use their older calls. The screen says which option the run will take if she does not answer, and at what time. Meanwhile the run keeps writing two sections that do not depend on the answer.', ids: ['s02'] },
  { title: 'Answered and left running.', body: 'She chooses "Leave both out". The run shrinks to a small card, so she can do other work while it finishes. The card shows the stage and the time left. It also shows that the first section is ready to read.', ids: ['s03'] },
  { title: 'The report.', body: 'The finished report has five sections, with citations. A button at the top says "5 assumptions". Each paragraph has a marker in the margin with the number of assumptions it rests on. A line under each heading names them.', ids: ['s04'] },
  { title: 'The assumptions.', body: 'The "5 assumptions" button opens a panel that lists all five. Each one says what the run chose, what else it could have been, why, and which sections rest on it. The one Imogen answered carries her name and the time.', ids: ['s05'] },
  { title: 'Change one.', body: 'She opens the period. The run had read "the last two quarters" as Q2 and Q3 2026, and she picks Q3 and Q4 2026 instead. Before anything runs, the panel says what the change costs. Two of the five sections rest on the period. The re-run takes about 6 minutes, against about 22 for the whole run. Sections 1, 3 and 4 stay as they are.', ids: ['s06'] },
  { title: 'Re-running two sections.', body: 'The report stays readable while two sections re-run. Sections 2 and 5 say "Updating". The other three say "Unchanged". When the two finish, each shows the time it was updated and a way to compare it with what it said before.', ids: ['s07', 's08'] },
].map((s) => ({
  key: s.title,
  text: (
    <p className="text-sm text-[var(--text-400)] leading-relaxed">
      <strong className="font-semibold text-[var(--text)]">{s.title}</strong> {s.body}
    </p>
  ),
  media: (
    <div className="space-y-6">
      {s.ids.map((id, i) => (
        <Fragment key={id}><Screen id={id} delay={i * STEP} /></Fragment>
      ))}
    </div>
  ),
}));

const decisions = [
  'Each assumption is written as a choice, with what else it could have been.',
  'The run asks only when the answer changes the result. It never stops the whole run to ask. If nobody answers, it says what it will do and when.',
  'A change re-runs as little of the report as it can. It gives the cost before it starts.',
];

const tests = [
  'Do analysts read the list of assumptions before the report or after? Watch where they go first on a finished run.',
  "Do analysts welcome one question during a run? Count how often they answer it before the run's default applies.",
  "Can a run be split so that two sections re-run without the other three? That is a question for AlphaSense's engineers before any design goes further.",
];

const protoCaptions: Record<string, string> = {
  s01: 'A run in progress. Three assumptions made, and one needs an answer. Click Answer.',
  s02: 'The question. Two options, and what the run does if nobody answers. Choose Leave both out.',
  s03: 'Answered and left running. Section 1 is ready. Click Open report.',
  s04: 'The report. Each paragraph shows how many assumptions it rests on. Click 5 assumptions.',
  s05: 'The assumptions. What the run chose, why, and which sections rest on it. Click Change on the period.',
  s06: 'Change one. 2 of 5 sections, about 6 minutes. Click Re-run 2 sections.',
  s07: 'Re-running two sections. The other three say Unchanged.',
  s08: 'Updated. Compare each changed section with what it said before.',
  s09: 'Nothing assumed. The panel says so in one line.',
  r01: "The Generative Search box from AlphaSense's article, rebuilt. Click Deep Research.",
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'The question', icon: <CircleHelp size={14} /> },
  { screen: 's03', label: 'Left running', icon: <Loader size={14} /> },
  { screen: 's04', label: 'The report', icon: <FileText size={14} /> },
  { screen: 's05', label: 'The assumptions', icon: <ListChecks size={14} /> },
  { screen: 's06', label: 'Change one', icon: <SlidersHorizontal size={14} /> },
  { screen: 's07', label: 'Re-running', icon: <RefreshCw size={14} /> },
  { screen: 's08', label: 'Updated', icon: <CircleCheck size={14} /> },
  { screen: 's09', label: 'Nothing assumed', icon: <SquareCheck size={14} /> },
  { screen: 'r01', label: 'The search box', icon: <Search size={14} /> },
];

function goToPrototype(e: MouseEvent<HTMLAnchorElement>) {
  const section = document.getElementById('prototype');
  if (!section) return;
  e.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  section.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  document.getElementById('prototype-heading')?.focus({ preventScroll: true });
  history.replaceState(null, '', '#prototype');
}

const sectionClass = 'px-4 md:px-10 py-20 border-t border-[var(--border)]';
const split = 'grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12';

export default function CaseStudyAlphaSenseWhatTheResearchAssumed() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing partial reruns for analysts changing wrong assumptions in an AI report" description="Unsolicited concept, not affiliated with AlphaSense. Deep Research lists the choices a question left open, and reruns only the affected sections when the analyst changes one." path="/for/alphasense" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing partial reruns for analysts changing wrong assumptions in an AI report</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Deep Research lists the choices a question left open, and reruns only the affected sections when the analyst changes one.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with AlphaSense. Made for: Senior/Staff Design Engineer and Senior/Staff Product Designer. November 2026.</p>
            </Reveal>
            <Reveal delay={0.24}>
              <a href="#prototype" onClick={goToPrototype} className="inline-flex items-center gap-1.5 rounded text-sm text-[#F45D01] underline underline-offset-2 decoration-[#F45D01]/40 hover:decoration-[#F45D01] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]">
                Try the prototype
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-7 lg:pl-10">
            <div className="relative lg:-mr-24 lg:w-[calc(100%+6rem)]">
              <Glow />
              <Reveal delay={0.12} y={22} className="relative">
                <Float amplitude={4} duration={8}>
                  <BrowserShot src={src('s01')} alt={alts.s01} width={size.s01[0]} height={size.s01[1]} loading="eager" />
                </Float>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── What the product does today ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">What the product does today</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                Deep Research is an option in AlphaSense's Generative Search box. <ExtLink href="https://www.alpha-sense.com/resources/product-articles/introducing-deep-research-in-alphasense/">AlphaSense's article on it</ExtLink> describes what happens when a reader asks it a question. The run plans, searches, shows its reasoning and writes a report with a citation beside each claim. The article puts a run at 10 to 30 minutes. The <ExtLink href="https://help.alpha-sense.com/en/articles/11065807-deep-research-conduct-in-depth-multi-step-research-autonomously">help centre page</ExtLink> says the reader can open a full log of how the plan was formed. It also says three reports can run at a time.
              </p>
              <p>
                The product is behind a login. I worked from the images in that article and from these two descriptions.
              </p>
            </Reveal>
          </div>
          <figure className="m-0 mt-12">
            <RevealGroup className="max-w-4xl">
              <Screen id="r01" />
            </RevealGroup>
          </figure>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                A citation says where a sentence came from. It does not say what the run decided for itself along the way. A question about "the last two quarters" leaves the run to decide which months that means. It also decides which companies count as peers and which kinds of source to leave out. The log records those choices in the order they happened. I found nothing public that lists them for the reader or lets the reader change one.
              </p>
              <p>
                A wrong choice is expensive, because the fix is another run. In <ExtLink href="https://aws.amazon.com/marketplace/reviews/reviews-list/prodview-fcrh3e2janq5y?page=1">reviews on the AWS Marketplace page</ExtLink> from October 2026, one says a run takes 10 to 20 minutes. Another says outputs sometimes contain errors or misreadings. These are a few short reviews of a product rated 4.6.
              </p>
              <p>
                I did not see a run in progress in the real product, so some of this may already be there.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── The feature ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The feature</h2></Reveal>
            <div className="lg:col-span-7 lg:col-start-6">
              <Reveal delay={0.08}>
                <p className="text-2xl md:text-3xl font-medium leading-snug tracking-tight text-[var(--text)]">
                  A Deep Research run lists its assumptions: every choice it made that the question did not settle. While it is still working, it asks the reader about the one that matters. In the finished report, each paragraph shows which assumptions it rests on. The reader can change one and re-run only the sections it affects.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className={sectionClass}>
          <Reveal><h2 className="text-2xl font-medium mb-4">How it works</h2></Reveal>
          <Reveal delay={0.08}>
            <p className="mb-12 max-w-2xl text-sm text-[var(--text-400)] leading-relaxed">
              The example follows one analyst, Imogen. She asks Deep Research: "How are European grocery retailers talking about own-label pricing over the last two quarters?" Own-label goods are the ones a retailer sells under its own brand.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                If a question names the company, the call and the topic, the run has nothing to choose. The panel then says "Nothing assumed" in one line.
              </p>
            )}
          >
            <Screen id="s09" />
          </RailAside>
        </section>

        {/* ── Three decisions ── */}
        <section className={sectionClass}>
          <Reveal><h2 className="text-2xl font-medium mb-10">Three decisions</h2></Reveal>
          <RevealGroup>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6 list-none p-0 m-0">
              {decisions.map((d, i) => (
                <Fragment key={d}><Reveal as="li" delay={i * STEP} className="group relative rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 pt-14 text-sm text-[var(--text-400)] leading-relaxed">
                  <FaintNumeral>{`0${i + 1}`}</FaintNumeral>
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl border border-[#F45D01]/50 opacity-0 motion-safe:transition-opacity motion-safe:duration-300 [@media(hover:hover)]:group-hover:opacity-70" />
                  <span className="relative">{d}</span>
                </Reveal></Fragment>
              ))}
            </ul>
          </RevealGroup>
        </section>

        {/* ── What I would test first ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">What I would test first</h2></Reveal>
            <RevealGroup className="lg:col-span-7 lg:col-start-6">
              <ul className="space-y-4 list-none p-0 m-0">
                {tests.map((t, i) => (
                  <Fragment key={t}><Reveal as="li" delay={i * STEP} className="flex gap-3 text-sm text-[var(--text-400)] leading-relaxed">
                    <NumberMarker>{String(i + 1)}</NumberMarker>
                    <span>{t}</span>
                  </Reveal></Fragment>
                ))}
              </ul>
            </RevealGroup>
          </div>
        </section>

        {/* ── Prototype ── */}
        <section id="prototype" className={`${sectionClass} scroll-mt-20 overflow-x-clip`}>
          <Reveal>
            <PrototypeFrame
              src="/prototypes/alphasense-what-the-research-assumed/index.html"
              title="Interactive prototype: what the research assumed"
              width={1440}
              height={900}
              frame="browser"
              layout="stacked"
              jumps={protoJumps}
              jumpsLabel="Jump to a step"
              captions={protoCaptions}
              initialScreen="s01"
              hint="Follow the orange hints inside the screen. Nothing is sent or stored."
              hints
              narrowHint="This is a desktop screen. Scroll sideways to see all of it."
              restartLabel="Start again"
              intro={
                <div className="max-w-2xl space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed">
                    This is a working prototype of a Deep Research run. Answer its question, read the report, open the assumptions, change one and watch two sections re-run.
                  </p>
                </div>
              }
            />
          </Reveal>
        </section>

        {/* ── About me ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">About me</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-6">
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                I'm Bukunmi Isijola, a product designer who also builds. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 "no contact form" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users and wrote the design system used across the whole product.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link to="/" className="text-sm text-[var(--text-300)] underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)]">
                  See my other work
                </Link>
                <button onClick={() => setContactOpen(true)} className="text-sm px-5 py-2.5 rounded-full bg-[var(--btn-bg)] text-[var(--btn-text)] font-medium">
                  Get in touch
                </button>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── What is real and what is not ── */}
        <section className="px-4 md:px-10 py-16 border-t border-[var(--border)]">
          <Reveal className="max-w-3xl">
            <h2 className="text-sm font-medium text-[var(--text-400)] mb-3">What is real and what is not</h2>
            <p className="text-xs text-[var(--text-500)] leading-relaxed">
              The first screen is rebuilt from an image of the Generative Search box in AlphaSense's article, as far as it could be read, and its sample questions are AlphaSense's own. The citation chips and the table follow the report shown in the same article. Everything else is my design, including the top bar, the run in progress and every state of the report. I chose the light theme because the public images of Generative Search are light. Inter is the typeface. Every time, date and estimate is invented, and so is the idea that a run can redo two sections and leave three alone. The analyst, her firm, the six retailers and everything they are reported to have said are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
