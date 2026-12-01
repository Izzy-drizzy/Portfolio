import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CalendarClock, CircleCheck, FileSearch, FileText, Flag, GitCompareArrows, LayoutDashboard, MessageCircle, Play, RefreshCw } from 'lucide-react';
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
const IMG = '/images/faculty-challenge-an-assumption/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 2000],
  r02: [2880, 2000],
  s01: [2880, 1800],
  s02: [2880, 1800],
  s03: [2880, 1800],
  s04: [2880, 1800],
  s05: [2880, 1800],
  s06: [2880, 1800],
  s07: [2880, 1800],
  s08: [2880, 2120],
};

// Screens that are narrower than a desktop page (a phone screen) are held to a phone width.
const narrow: Record<string, boolean> = {};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Decision Hub home rebuilt from Faculty's marketing images: a greeting to Avery, an Ask anything box with Create, Show and Optimise buttons, and five notifications as cards",
  r02: "ADA beside a scenario, rebuilt from Faculty's marketing images: a chat column with the agent's reply and a What Frontier did box, next to the Consolidate Production scenario and its parameters",
  s01: "The recommendation to move lines 5021 and 5034 to Site A in March 2027, with the saving, the on-time delivery, Medium confidence and four assumptions, each with a source and an evidence word",
  s02: "The evidence for assumption 2: a supplier lead time of 4 weeks, typical of 14 deliveries, a chart of those deliveries from 3 to 6 weeks and a note that no delivery after 2 October 2026 is in the data",
  s03: "The challenge form: the original 4 weeks locked, a new value of 7 weeks until June 2027 with its source, and a request for Noor Haddad to confirm",
  s04: "The recommendation running again: a Planning Agent bar reading 5 of 8 steps, three assumptions marked Reused and the other steps marked Done, Working or Waiting, with the button to the second recommendation greyed out",
  s05: "The two recommendations side by side, with 6 of 11 rows marked Different, Better or Worse and the unchanged rows folded away",
  s06: "The decision: options to accept the second recommendation, keep the first or ask someone else, with a field for the rationale and a date to compare the result",
  s07: "The decision record on one page: the first recommendation, the challenge with its confirmation, the second recommendation and the decision with its rationale",
  s08: "The record as it would look on 30 September 2027: the recorded saving of £0.52m beside the expected £0.56m, and a note that assumption 2 held",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} className={narrow[id] ? 'max-w-[20rem]' : ''} />;
}

const railSteps = [
  { title: "The recommendation.", body: <>{"ADA recommends moving lines 5021 and 5034 to Site A in March 2027, saving £1.84m a year, with on-time delivery at 91% for 6 weeks during the move. Confidence is Medium, and the card says why: assumption 3 rests on 2 past changeovers, and assumption 2 has no delivery after 2 October 2026. Below are the four assumptions, each with its source and an evidence word with an icon: Strong, Fair or Limited."}</>, ids: ["s01"] },
  { title: "The evidence.", body: <>{"Assumption 2 puts the supplier lead time for the main resin at 4 weeks, \"Typical of 14 deliveries\". A chart shows those deliveries, from 3 to 6 weeks. A note says no delivery after 2 October 2026 is in the data."}</>, ids: ["s02"] },
  { title: "The challenge.", body: <>{"The original 4 weeks stays locked. Avery enters 7 weeks until June 2027, from a \"Supplier notice received 24 November 2026\", and asks Noor Haddad, Supply planning lead, to confirm."}</>, ids: ["s03"] },
  { title: "Running again.", body: <>{"A \"Planning Agent\" bar reads \"5 of 8 steps, 63%\". Below it, assumptions 1, 3 and 4 are marked Reused, and the steps being worked out again are marked Done, Working or Waiting. The button to the second recommendation stays greyed out until the run finishes."}</>, ids: ["s04"] },
  { title: "What changed.", body: <>{"The two recommendations sit side by side. Six of 11 rows differ, each marked Different, Better or Worse with an icon. Line 5034 now moves in March 2027 and 5021 in July 2027. The first-year saving falls to £1.12m, and on-time delivery drops to 93% for 3 weeks. The five unchanged rows are folded away."}</>, ids: ["s05"] },
  { title: "The decision.", body: <>{"Avery can accept the second recommendation, keep the first or ask someone else to decide. Accepting asks for a rationale in one or two sentences and a date to compare the result, 30 September 2027."}</>, ids: ["s06"] },
  { title: "The record.", body: <>{"One page holds the first recommendation, the challenge with Noor's confirmation at 16:12 on 30 November 2026, the second recommendation and Avery's decision of 1 December 2026 with its rationale."}</>, ids: ["s07"] },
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

const closing = [
  { id: "s08", text: <>{"The record can be opened as it would look on 30 September 2027. It sets £0.52m recorded saving against £0.56m expected, a difference of \"£0.04m below\". It also says assumption 2 held, because the 4 deliveries from March to June 2027 took a typical 7 weeks."}</> },
];

const decisions = [
  "A recommendation never appears without the assumptions it rests on and where each came from.",
  "A challenge sits beside the original. The original value and its source stay on record, and the new value is marked unconfirmed until a colleague confirms it.",
  "Confidence and evidence are given as words, each with a short reason or an icon beside the colour.",
];

const tests = [
  "Does seeing the assumptions make people trust a recommendation more, or doubt all of it? Watch operations leads work a real decision with and without the list.",
  "Does the challenge form ask for the right things? Give decision makers a recent case where they knew something the data did not, and see if they can fill it in unaided.",
  "Is the record useful months later? Show a past record to the person who decided and to a reviewer, and ask what they look for first.",
];

const protoCaptions: Record<string, string> = {
  s01: "The recommendation and the four assumptions it rests on. Open the evidence for assumption 2.",
  s02: "The evidence. 14 deliveries, typically 4 weeks, and nothing after 2 October 2026.",
  s03: "The challenge. The original value stays, and a colleague is asked to confirm the new one.",
  s04: "Running again. Three assumptions are reused and the rest are worked out again.",
  s05: "What changed. 6 of 11 rows differ between the two recommendations.",
  s06: "The decision, with a rationale and a date to compare the result.",
  s07: "The record. Both recommendations, the challenge and the decision on one page.",
  s08: "The record on 30 September 2027, with the recorded saving beside the expected one.",
  r01: "The Decision Hub home from Faculty's marketing images, rebuilt.",
  r02: "ADA beside a scenario, rebuilt from Faculty's marketing images.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "The evidence", icon: <FileSearch size={14} /> },
  { screen: "s03", label: "The challenge", icon: <Flag size={14} /> },
  { screen: "s04", label: "Running again", icon: <RefreshCw size={14} /> },
  { screen: "s05", label: "What changed", icon: <GitCompareArrows size={14} /> },
  { screen: "s06", label: "The decision", icon: <CircleCheck size={14} /> },
  { screen: "s07", label: "The record", icon: <FileText size={14} /> },
  { screen: "s08", label: "On 30 September 2027", icon: <CalendarClock size={14} /> },
  { screen: "r01", label: "The Decision Hub", icon: <LayoutDashboard size={14} /> },
  { screen: "r02", label: "ADA today", icon: <MessageCircle size={14} /> },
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

export default function CaseStudyFacultyChallengeAnAssumption() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a way for operations leads to challenge a recommendation's assumptions" description="Unsolicited concept, not affiliated with Faculty. Frontier lists the assumptions behind a recommendation with sources, and ADA, its decision agent, reruns it when a user challenges one." path="/for/faculty" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">{"Designing a way for operations leads to challenge a recommendation's assumptions"}</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                {"Frontier lists the assumptions behind a recommendation with sources, and ADA, its decision agent, reruns it when a user challenges one."}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">{"Unsolicited concept, not affiliated with Faculty. Made for: Senior Product Designer. November 2026."}</p>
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
                <ExtLink href={"https://faculty.ai/frontier"}>{"Frontier"}</ExtLink>{" models a business decision from an organisation's own data and recommends options. People work in the "}<ExtLink href={"https://faculty.ai/decision-hub"}>{"Decision Hub"}</ExtLink>{", which Faculty describes as the record of decisions, their rationale, actions due, and expected and recorded outcomes. Beside it sits "}<ExtLink href={"https://faculty.ai/ai-decision-agent-ada"}>{"ADA"}</ExtLink>{" (AI Decision Agent), a chat panel that runs what-if scenarios and states its confidence and reasoning."}
              </p>
              <p>
                {"I worked from Faculty's product pages and a few marketing images, without opening the product or watching its two product videos."}
              </p>
            </Reveal>
          </div>
          <figure className="m-0 mt-12">
            <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Screen id="r01" delay={0} />
              <Screen id="r02" delay={STEP} />
            </RevealGroup>
          </figure>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                {"Faculty states the problem itself. "}<ExtLink href={"https://faculty.ai/en-gb/insights/articles/agents-are-automating-the-white-box-world-of-decision-making"}>{"An article on agents"}</ExtLink>{" says a decision you cannot defend is one you cannot make. "}<ExtLink href={"https://faculty.ai/en-gb/insights/articles/ai-wont-fix-clinical-trials-until-we-redesign-how-decisions-are-made"}>{"Another"}</ExtLink>{" says the reasoning behind high-stakes choices mostly goes unrecorded. The "}<ExtLink href={"https://jobs.ashbyhq.com/faculty/e3aeb7d9-8630-4ca1-9f21-48df870d1e5a"}>{"Frontier posting"}</ExtLink>{" asks how evidence is surfaced, how recommendations are explained and how people push back."}
              </p>
              <p>
                {"I could not read any user reviews, so the case rests on what Faculty's public material shows and does not show. ADA already states confidence and explains its reasoning. The Hub promises a record of decisions with their rationale, and the "}<ExtLink href={"https://faculty.ai/insights/articles/faculty-launches-frontier-3-the-next-evolution-in-decision-intelligence-for-enter"}>{"Frontier 3 announcement"}</ExtLink>{" mentions modelling multiple scenarios. I found no sign of a list of assumptions with a source for each, a way to challenge one, a comparison of two recommendations, or a record that ties a challenge to a decision. Some of this may exist where I could not see it."}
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
                  {"A recommendation lists the few assumptions it rests on, each with its source and how much evidence stands behind it. The user can challenge one with what they know, and a colleague confirms it. ADA works the recommendation out again and shows what changed. The challenge, the decision and its rationale go into the decision record, with a date to check the result."}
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
              {"The example follows Avery, an operations lead at a made-up manufacturer, deciding whether to move two production lines from Site B to Site A."}
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <div className="mt-16 space-y-16">
            {closing.map((c) => (
              <Fragment key={c.id}><RailAside text={<p className="text-sm text-[var(--text-400)] leading-relaxed">{c.text}</p>}>
                <Screen id={c.id} />
              </RailAside></Fragment>
            ))}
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
              src="/prototypes/faculty-challenge-an-assumption/index.html"
              title={"Interactive prototype: challenge an assumption"}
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
                    {"This is a working prototype of a recommendation in Frontier. Open the evidence behind one assumption, challenge it, watch the recommendation run again and record the decision."}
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
                {"I'm Bukunmi Isijola, a product designer who also builds. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 \"no contact form\" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users and wrote the design system used across the whole product."}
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
              {"Two screens rebuild Faculty's marketing images of the Decision Hub home and of ADA beside the \"Consolidate Production\" scenario. The name Avery, \"Production Plan - Site B\", that scenario and \"Product 5021\" come from those images, as do the dark canvas, the olive ADA column, the lime buttons, \"What Frontier did\" and the progress bar on s04. Everything from s01 to s08 is new design. No screen of the record, the results or the navigation is public, so the real ones will look different. Colours were read from image pixels and are approximate. Lato and Inter Tight stand in for Faculty's typefaces. These are made up: the manufacturer, line 5034, Site A, the supplier, Avery's role, Noor Haddad, every figure and date, the evidence words Strong, Fair and Limited, and the names \"First recommendation\", \"Second recommendation\" and \"Planning Agent\". Frontier may already let a user change an assumption and compare runs, and I could not check this."}
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
