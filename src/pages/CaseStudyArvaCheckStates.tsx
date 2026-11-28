import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CircleCheck, FileText, Gavel, History, Inbox, Loader, Play, Search } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import BrowserShot from '../components/concept/BrowserShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import StepRail from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/arva-check-states/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 2966],
  s03: [2880, 2870],
  s03b: [2880, 2870],
  s03c: [2880, 2870],
  s04: [2880, 2522],
  s04b: [2880, 2522],
  s05: [2880, 1814],
  s06: [2880, 2530],
  s07: [2880, 1800],
  s08: [2880, 2508],
  s09: [2880, 1800],
};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "A customer profile rebuilt from Arva's 2024 launch post: a list of checks, each with a one-line reason, a confidence figure and an Accepted chip, and one open to two columns, User-provided and Agent-inferred",
  s01: 'The customer profile for Tamarind Row Trading Ltd: a status row counting one check that needs review, one that could not run and one still running, a Confirm button that is off with the reason beside it, and five checks in mixed states',
  s02: 'The Business activities check opened to User-provided and Agent-inferred columns, each inferred value with its source and date, disagreeing values paired, and a Why 62% explanation',
  s03: 'The company website opened in a side panel over the profile, with the captured text, the sentence the agent used, the address, the capture time and the agent version',
  s03b: 'The company registry record opened in the same side panel',
  s03c: 'The domain record opened in the same side panel',
  s04: 'The decision panel on the Business activities check, with Accept, Reject and Ask the customer for more, and a field for the reason',
  s04b: 'The same panel after saving without a reason, with the reason field marked and a line saying what is missing',
  s05: 'The profile after the decision: the row reads Rejected by Imogen Clarke with the time and her reason, and the agent result underneath',
  s06: 'The profile with Documents running, showing which of three files it is reading, and Sanctions screening could not run, saying what failed and what it blocks, with a Retry button',
  s07: 'The profile with every check accepted or decided, and the status row saying which result the profile will get',
  s08: "The Audit log tab: every step by the agent and by Imogen in time order, with her entries set apart from the agent's",
  s09: 'The Documents tab for a customer with no documents yet, with one line on what will appear there and how documents arrive',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'Checks in mixed states.', body: 'Imogen, an analyst at Acme Bank, opens the made-up Tamarind Row Trading Ltd. Two checks are accepted, one needs review at 62%, one is still running and one could not run. The status row counts them, and Confirm is off with the reason beside it.', ids: ['s01'] },
  { title: 'The evidence.', body: 'Business activities opens to the same two columns as today. Every inferred value now carries its source and the date it was read. Values that disagree are marked and paired, and "Why 62%" gives the two things that lowered the score.', ids: ['s02'] },
  { title: 'A source.', body: 'The company website opens in a side panel with the captured text, the sentence the agent used, the address, the capture time and the agent version. The registry and the domain record open the same way.', ids: ['s03', 's03b', 's03c'] },
  { title: 'The decision.', body: 'Imogen chooses Accept, Reject or Ask the customer for more. A reason is required, and saving without one marks the field and says what is missing.', ids: ['s04', 's04b'] },
  { title: 'After the decision.', body: 'The row reads Rejected by Imogen Clarke, with the time and her reason. The agent\'s own result stays underneath.', ids: ['s05'] },
  { title: 'Running and could not run.', body: 'Documents shows which of the three files it is reading. Sanctions screening says what failed and what it blocks, and offers Retry.', ids: ['s06'] },
  { title: 'Ready to confirm.', body: 'After the retry every check is accepted or decided, and the status row says which result the profile will get.', ids: ['s07'] },
  { title: 'The audit log.', body: 'Every step by the agent and by Imogen, in time order, with her entries set apart from the agent\'s.', ids: ['s08'] },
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
  'A fact with no source says so. One industry code on the evidence screen is marked "No source" because the agent inferred it from the website text.',
  "The analyst's decision sits beside the agent's result. Both stay in the record.",
  'Every state has a word and an icon as well as a colour, and says what it blocks and what to do next.',
];

const tests = [
  'Do paired values help an analyst find the reason for a low score? Give analysts the same case with and without the pairing and time them.',
  'Does a required reason improve the record or slow sign-off? Compare the reasons analysts write with what an auditor needs to read later.',
  'Do the state names mean the same thing at different banks? Check Needs review, Running and Could not run with analysts from two or three teams.',
];

const protoCaptions: Record<string, string> = {
  r01: "The customer profile in Arva's 2024 launch post, rebuilt.",
  s01: 'Checks in mixed states. Confirm is off, with the reason beside it. Open Business activities.',
  s02: 'The evidence. Each inferred value has its source and date. Open a source, or decide on the check.',
  s03: 'A source. The captured text, with the sentence the agent used.',
  s03b: 'The company registry record.',
  s03c: 'The domain record.',
  s04: 'The decision. Accept, reject or ask the customer for more. Click Save decision.',
  s04b: 'A reason is required. The field says what is missing.',
  s05: "After the decision. The analyst's reason sits above the agent's result. Open Sanctions screening.",
  s06: 'Running and could not run. Each says what it blocks. Click Retry.',
  s07: 'Ready to confirm. The status row says which result the profile will get. Click Confirm.',
  s08: "The audit log. The analyst's entries are set apart from the agent's.",
  s09: 'No documents yet. One line on what will appear.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'The evidence', icon: <Search size={14} /> },
  { screen: 's03', label: 'A source', icon: <FileText size={14} /> },
  { screen: 's04', label: 'The decision', icon: <Gavel size={14} /> },
  { screen: 's05', label: 'After the decision', icon: <CircleCheck size={14} /> },
  { screen: 's06', label: 'Running and could not run', icon: <Loader size={14} /> },
  { screen: 's07', label: 'Ready to confirm', icon: <CircleCheck size={14} /> },
  { screen: 's08', label: 'Audit log', icon: <History size={14} /> },
  { screen: 's09', label: 'No documents yet', icon: <Inbox size={14} /> },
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

export default function CaseStudyArvaCheckStates() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="One check, every state" description="An unsolicited concept for Arva's customer profile. Not affiliated with Arva AI." path="/for/arva" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">One check, every state</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                An unsolicited concept for Arva's customer profile. Not affiliated with Arva AI.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Made for: Product UI Designer. November 2026.</p>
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
                Arva's agents do the review work when a bank takes on a business customer. The one product screen I could find in public is in <ExtLink href="https://www.ycombinator.com/launches/LZW-arva-ai-ai-agents-for-instant-global-kyb-onboarding">Arva's 2024 launch post on Y Combinator</ExtLink>. It shows a customer profile as a list of checks. Each check has a one-line reason, a confidence figure and an Accepted chip, and one of them opens to two columns, User-provided and Agent-inferred.
              </p>
              <p>
                Arva's pages today say each risk decision links to its sources, that analysts keep the final judgment, and that analyst decisions and overrides are used to improve the agents (<ExtLink href="https://www.arva.ai/agents/onboarding-ai">Onboarding AI</ExtLink>, <ExtLink href="https://www.arva.ai/platform/agentcore">AgentCore</ExtLink>).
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
                The 2024 screen shows checks that went well. It does not show where an inferred fact came from, what a check looks like while it is running or when it could not run, or how an analyst disagrees with one check. The posting for this role asks for complete journeys with loading, empty, error and validation states, and for dense information that is easier to scan and act on.
              </p>
              <p>
                The live product is behind a login and two years newer than that screen, so some of this very likely exists already. What follows is how I would design it from the public starting point.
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
                  Each check on a customer profile opens to the evidence behind every inferred fact. A check has a designed state for running, for could not run and for needs review. The analyst can overrule one check with a reason, and the reason is written to the audit log.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className={sectionClass}>
          <Reveal><h2 className="text-2xl font-medium mb-12">How it works</h2></Reveal>
          <StepRail steps={railSteps} />
          <div className={`${split} mt-16`}>
            <Reveal className="lg:col-span-5">
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                A customer with no documents yet sees one line on what will appear there and how documents arrive.
              </p>
            </Reveal>
            <div className="lg:col-span-7">
              <Screen id="s09" />
            </div>
          </div>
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
              src="/prototypes/arva-check-states/index.html"
              title="Interactive prototype: one check, every state"
              width={1440}
              height={900}
              frame="browser"
              layout="stacked"
              jumps={protoJumps}
              jumpsLabel="Jump to a step"
              captions={protoCaptions}
              initialScreen="s01"
              hint="Click the buttons inside the screen. Nothing is sent or stored."
              narrowHint="This is a desktop screen. Scroll sideways to see all of it."
              restartLabel="Start again"
              intro={
                <div className="max-w-2xl space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed">
                    This is a working prototype of the customer profile. Open a check, look at a source, make a decision, or jump to any state.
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
                I'm Bukunmi Isijola, a product designer who also builds. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 "no contact form" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. I built the studio's shared Figma design system from auto-layout components. At Hobpay I wrote the design system, which was used across the whole product.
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
              The first screen is rebuilt from the 2024 screen in Arva's launch post. The rest is my design. I have not seen the logged-in product. These labels come from Arva's screen: Dashboard, Customers, Agents, API keys, Profile, Documents, Audit log, Accepted, Confirm, User-provided and Agent-inferred. Guesses and stand-ins: the other state names, the source chips, the decision panel, the layout of the audit log, the icons, and Outfit standing in for Arva's typeface. All people, companies, company numbers, scores, times and web addresses on my screens are made up, including Tamarind Row Trading Ltd. Acme Bank is the placeholder name in Arva's own screen.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
