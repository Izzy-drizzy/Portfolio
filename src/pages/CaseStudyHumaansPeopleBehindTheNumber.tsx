import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ChartColumn, House, Percent, Pin, Play, SlidersHorizontal, UserRound, Users } from 'lucide-react';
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
const IMG = '/images/humaans-people-behind-the-number/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 1800],
  r02: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 1920],
  s03: [2880, 1920],
  s04: [2880, 1920],
  s05: [2880, 2040],
  s06: [2880, 2160],
  s07: [2880, 1800],
  s07a: [2880, 1800],
};

// Screens that are narrower than a desktop page (a phone screen) are held to a phone width.
const narrow: Record<string, boolean> = {};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "Home rebuilt from Humaans' marketing images: a dark sidebar, a greeting to Helen over a photograph, and cards for headcount, turnover and attrition, each with a chart",
  r02: "People rebuilt from Humaans' marketing images: a list of 80 members with photographs, job titles, locations and team tags",
  s01: "The Reports page with a field reading Ask a question about your people above the saved reports",
  s02: "The answer: a bar chart and a table of leavers, average headcount and attrition for each department, with one line giving the period and the rule in words",
  s03: "A side panel headed 3 people left Engineering between 1 June and 30 November 2026, with the sum, three people with leaving dates and reasons, and a link to add a missing reason",
  s04: "The Change the rule form with the period, who counts as a leaver and whether to count contractors, showing 5.0% from 4 leavers against 7.5% from 6 leavers now",
  s05: "The report under the rule Voluntary leavers only, with Engineering at 6.3% and Operations at 0.0%, and a note about one leaver with no reason recorded",
  s06: "Home with a fourth card, Attrition by department, last 6 months, with the rule and the period under its title and a bar for each department",
  s07: "A manager's view of the same question showing Sales only, with 2 leavers, 16 average headcount and 12.5%, and a note on what he can see",
  s07a: "The side panel opened from the manager's figures, listing Rachel Dunne and Marcus Bell",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} className={narrow[id] ? 'max-w-[20rem]' : ''} />;
}

const railSteps = [
  { title: "The question.", body: <>{"On the Reports page, above her saved reports, a field reads \"Ask a question about your people\". The hint under it says she only sees answers about people her role already lets her see. Helen types \"What was attrition by department over the last 6 months?\""}</>, ids: ["s01"] },
  { title: "The answer.", body: <>{"A bar chart and a table show leavers, average headcount and attrition for each department. Under the question, one line gives the period, 1 Jun to 30 Nov 2026, and the rule in words. Across all departments, 6 people left from an average headcount of 80, so attrition is 7.5%. Every leaver count and attrition figure above zero is a link."}</>, ids: ["s02"] },
  { title: "The people behind a number.", body: <>{"Engineering's 9.4% opens a side panel headed \"3 people left Engineering between 1 June and 30 November 2026\". It shows the sum: 3 leavers divided by 32 average headcount. Daniel Okoye, Sarah Whitlock and Tom Ferris are listed with leaving date, length of service and reason. Tom's reason reads \"No reason recorded\", with a link to add it on his profile. Sales, Operations and the whole company open the same panel with their own people."}</>, ids: ["s03"] },
  { title: "Change the rule.", body: <>{"A \"Change\" link after the rule opens a short form with the period, who counts as a leaver and whether to count contractors. Helen picks \"Voluntary only\". Before she applies it, the form shows 5.0% from 4 leavers, against 7.5% with 6 leavers now."}</>, ids: ["s04"] },
  { title: "The new answer.", body: <>{"A \"Voluntary leavers only\" tag now sits before the rule. Engineering drops to 6.3% and Operations to 0.0%. A note says 1 leaver in Engineering has no reason recorded and is not counted, with the same link to add it. Under this rule the panels for Engineering, Sales and the whole company list only voluntary leavers."}</>, ids: ["s05"] },
  { title: "Kept on Home.", body: <>{"\"Keep on Home\" adds a fourth card to Home, \"Attrition by department, last 6 months\". The rule and the period sit in small text under its title, above 5.0% and a bar for each department."}</>, ids: ["s06"] },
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
  { id: "s07", text: <>{"Martin Holt, a sales manager, asks the same question and sees Sales only: 2 leavers, 16 average headcount, 12.5%. A note tells him he can see his own department and should ask an owner for the rest."}</> },
  { id: "s07a", text: <>{"His two figures open the same panel, with Rachel Dunne and Marcus Bell."}</> },
];

const decisions = [
  "Each leaver count and attrition figure above zero opens the people behind it. Average headcount figures are plain text, because an average has no list of people behind it.",
  "The rule is written in words next to the figure, and it goes with the report to Home.",
  "A missing leaving reason is named on the report, with a link to fix it on the profile.",
];

const tests = [
  "Does opening the people behind a figure change how much a people lead trusts it? Ask leads to explain a figure to a mock board, with and without the panels.",
  "Do readers notice the rule? Show the Home card to people who did not set it up and ask who the 5.0% counts.",
  "How much of this does the AI Companion already do? Ask it the same question and compare what it shows.",
];

const protoCaptions: Record<string, string> = {
  s01: "Reports. Ask a question about your people.",
  s02: "The answer. Every leaver count and attrition figure above zero opens the people behind it.",
  s03: "Three people left Engineering. The sum, the people and the rule that counted them.",
  s03b: "The same panel for Sales.",
  s03c: "The same panel for Operations.",
  s03d: "The same panel for the whole company.",
  s04: "Change the rule and see the new figure before applying it.",
  s05: "Voluntary leavers only. One leaver has no reason recorded and is not counted.",
  s05a: "The people counted in Engineering under the new rule.",
  s05b: "The people counted in Sales under the new rule.",
  s05c: "The people counted across the company under the new rule.",
  s06: "Kept on Home, with the rule and the period under the title.",
  s07: "A manager asks the same question and sees one department.",
  s07a: "The manager's figures open the same panel.",
  r01: "Home from Humaans' marketing images, rebuilt.",
  r02: "People from Humaans' marketing images, rebuilt.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "The answer", icon: <ChartColumn size={14} /> },
  { screen: "s03", label: "The people behind a number", icon: <Users size={14} /> },
  { screen: "s04", label: "Change the rule", icon: <SlidersHorizontal size={14} /> },
  { screen: "s05", label: "The new answer", icon: <Percent size={14} /> },
  { screen: "s06", label: "Kept on Home", icon: <Pin size={14} /> },
  { screen: "s07", label: "A manager's view", icon: <UserRound size={14} /> },
  { screen: "r01", label: "Home today", icon: <House size={14} /> },
  { screen: "r02", label: "People today", icon: <Users size={14} /> },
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

export default function CaseStudyHumaansPeopleBehindTheNumber() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a list of leavers behind each turnover figure for HR teams" description="Unsolicited concept, not affiliated with Humaans. In Humaans Reports, a question gets a chart whose turnover counts open to the people behind them, with the rule that counted them." path="/for/humaans" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">{"Designing a list of leavers behind each turnover figure for HR teams"}</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                {"In Humaans Reports, a question gets a chart whose turnover counts open to the people behind them, with the rule that counted them."}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">{"Unsolicited concept, not affiliated with Humaans. Made for: Senior Product Designer. November 2026."}</p>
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
                  <BrowserShot src={src('s03')} alt={alts.s03} width={size.s03[0]} height={size.s03[1]} loading="eager" />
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
                <ExtLink href={"https://humaans.io"}>{"Humaans"}</ExtLink>{" is an HR system, where a company keeps its "}<ExtLink href={"https://humaans.io/features/employee-database"}>{"record of everyone who works there"}</ExtLink>{". Its "}<ExtLink href={"https://humaans.io/features/reports"}>{"Reports page"}</ExtLink>{" describes reports as exports of employee data. Its "}<ExtLink href={"https://humaans.io/features/insights"}>{"Insights page"}</ExtLink>{" covers turnover, headcount changes, salary spend and tenure. In 2025 Humaans added a Home view with headline figures and shortcuts ("}<ExtLink href={"https://humaans.io/product-releases-2025"}>{"product releases 2025"}</ExtLink>{")."}
              </p>
              <p>
                {"I worked from Humaans' marketing images, which use demo data. I did not open the live product, and Reports, Insights and Tables were not visible at a readable size."}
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
                {"Reporting is the criticism I found most often, but the evidence is thin. A search summary of "}<ExtLink href={"https://www.g2.com/products/humaans/reviews"}>{"Humaans' G2 reviews"}</ExtLink>{" lists inadequate reporting among the common complaints, though the page itself would not load for me. A review aggregator, "}<ExtLink href={"https://toolradar.com/tools/humaans"}>{"Toolradar"}</ExtLink>{", says reviewers often export data to build fuller reports, and it gives no dates. A 2024 review on "}<ExtLink href={"https://softwarefinder.com/hr/humaans/reviews"}>{"Software Finder"}</ExtLink>{" says reporting was being worked on. I found no review from the last 12 months."}
              </p>
              <p>
                {"Humaans keeps working on this. The 2025 releases added report filters by department, manager and contract type. In September 2026 it rebuilt its "}<ExtLink href={"https://humaans.io/blog/meet-your-new-ai-companion-now-20x-more-powerful"}>{"AI Companion"}</ExtLink>{" so that anyone can ask questions about their company, and it may already answer a question like the one below. Its post does not say whether it shows the people behind a figure or how the figure was worked out. I found no public sign of either, and no published definition of attrition or turnover."}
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
                  {"A people lead asks a question in Reports and gets a chart and a table. Each leaver count and attrition figure opens a list of the people it counts, with the rule that counted them. The lead can change the rule and see the new figure before applying it. The report, with its rule, can then be kept on Home."}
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
              {"The example follows Helen Marsh, Head of People at a made-up company of about 80 people, a week before a board meeting."}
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
              src="/prototypes/humaans-people-behind-the-number/index.html"
              title={"Interactive prototype: the people behind the number"}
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
                    {"This is a working prototype of a report. Ask the question, open the people behind a figure, change the rule and keep the report on Home."}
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
              {"The Home and People screens are rebuilt from Humaans' marketing images, and their sidebar, card and table styles carry into the new screens. Everything else is my design, including the layout of the Reports page and the icons. The saved report names come from Humaans' Reports page. Inter stands in for the app's typeface, which I could not identify. The Home photograph and the portraits are free-licence photographs from Pexels, and the names are unrelated to the people in them. The company, Wexcombe, and every person, figure and date are made up. So are the rule wording, the reason labels, how Turnover is worked out on Home and the comparisons with the previous period. Limiting answers by role in Reports is a proposal. I could not see the AI Companion, Reports, Insights, Tables, the glossary or the help centre, and any of them may already cover part of this."}
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
