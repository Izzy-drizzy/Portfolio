import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Brain, FileText, History, Inbox, Pencil, Play, ScrollText } from 'lucide-react';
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
const IMG = '/images/spendesk-where-a-field-came-from/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 2000],
  r02: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 2320],
  s03: [2880, 2320],
  s04: [2880, 2320],
  s05: [2880, 1920],
  s06: [2880, 1800],
  s07: [2880, 1800],
};

// Screens that are narrower than a desktop page (a phone screen) are held to a phone width.
const narrow: Record<string, boolean> = {};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Accounts payable Review tab as it is today: a list of invoices on the left and one open invoice with its fields on the right",
  r02: "The Bookkeeping agent's panel as it is today: a green Passes review banner saying the payable looks like past ones, above a payable's fields",
  s01: "The Review queue with 9 invoices split into Needs attention and Passes review, and the Tarnbrook Print Ltd row naming Cost center and how the last 6 payables used it",
  s02: "Invoice TP-20418 for £1,842.00 beside its fields, with a Needs attention card for 1 field, a robot icon and source line on each filled field and Cost center tagged Check this one",
  s03: "The last 6 payables from Tarnbrook Print Ltd, with the one from 25 Jun 2026 that used Events picked out",
  s04: "Correcting the cost center to Events, with a choice to apply it to this invoice only or to future invoices from the supplier that mention a conference",
  s05: "The queue again with the groups reading 1 and 8, and the Tarnbrook row saying Cost center changed to Events by Dana Whitlock, with a Move to Schedule button",
  s06: "The What the agent has learned list under Accounting setup, with 3 corrections that each have an Undo button",
  s07: "The record for invoice TP-20418, listing each field the agent filled with its source and time, then Dana's change and the verdict moving to Passes review",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} className={narrow[id] ? 'max-w-[20rem]' : ''} />;
}

const railSteps = [
  { title: "The queue.", body: <>{"The Review tab splits 9 invoices into \"Needs attention\" (2) and \"Passes review\" (7). For Tarnbrook Print Ltd the row names Cost center, the team or budget a cost is charged to, with \"5 of the last 6 used Marketing, 1 used Events\"."}</>, ids: ["s01"] },
  { title: "One invoice.", body: <>{"Invoice TP-20418, for £1,842.00, sits beside its fields. A card reads \"Needs attention: 1 field\" and says the payable that used Events also mentioned a conference. Each filled field has a robot icon and a source line, such as \"Read from the invoice\". Cost center is tagged \"Check this one\"."}</>, ids: ["s02"] },
  { title: "Where the value came from.", body: <>{"\"See the 6\" opens the last 6 payables from this supplier. The one from 25 Jun 2026, for the summer conference, used Events and is picked out."}</>, ids: ["s03"] },
  { title: "Correct it.", body: <>{"Dana sets the cost center to Events and applies it to \"This invoice and future invoices from Tarnbrook Print Ltd that mention a conference\". The card says the agent will fill in Events next time and say why, and that the choice can be undone under \"What the agent has learned\"."}</>, ids: ["s04"] },
  { title: "Back in the queue.", body: <>{"The groups now read 1 and 8. The Tarnbrook row says \"Cost center changed to Events by Dana Whitlock\" and offers \"Move to Schedule\"."}</>, ids: ["s05"] },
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
  { id: "s06", text: <>{"Under Accounting setup, \"What the agent has learned\" lists 3 corrections, each with Undo."}</> },
  { id: "s07", text: <>{"The record for TP-20418 shows each field the agent filled at 08:52, with its source. It then shows Dana's change at 11:26 and the agent's verdict moving to \"Passes review\"."}</> },
];

const decisions = [
  "Every field the agent fills in says where its value came from, in words a finance person would use.",
  "The verdict names the one field the agent is unsure of and gives the reason.",
  "The person who corrects a field decides how far the change reaches, and can undo it later in one place.",
];

const tests = [
  "Do source lines help reviewers find the wrong field faster? Time them on a week of invoices with and without the lines.",
  "Do reviewers choose the right reach? Give them cases with one clear answer and count their picks.",
  "Would an auditor rely on the record? Show it to a controller and an auditor and ask what is missing.",
];

const protoCaptions: Record<string, string> = {
  s01: "The queue. Two invoices need attention, and each row says which field and why. Click Review.",
  s02: "One invoice. Every filled field says where its value came from. Click See the 6.",
  s03: "The last 6 payables from this supplier. One used Events, for a conference.",
  s04: "Correct it. Choose this invoice only, or future invoices like it.",
  s05: "Back in the queue. The invoice passes review and the row says who changed what.",
  s06: "What the agent has learned, each with Undo.",
  s07: "The record for one invoice. Which fields the agent filled, and what a person changed.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "One invoice", icon: <FileText size={14} /> },
  { screen: "s03", label: "The last 6", icon: <History size={14} /> },
  { screen: "s04", label: "Correct it", icon: <Pencil size={14} /> },
  { screen: "s05", label: "Back in the queue", icon: <Inbox size={14} /> },
  { screen: "s06", label: "What the agent has learned", icon: <Brain size={14} /> },
  { screen: "s07", label: "The record", icon: <ScrollText size={14} /> },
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

export default function CaseStudySpendeskWhereAFieldCameFrom() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing Spendesk's bookkeeping agent for finance teams answerable for every entry" description="Unsolicited concept, not affiliated with Spendesk. The agent names the source of each field it fills, and the reviewer chooses how far a correction reaches." path="/for/spendesk" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">{"Designing Spendesk's bookkeeping agent for finance teams answerable for every entry"}</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                {"The agent names the source of each field it fills, and the reviewer chooses how far a correction reaches."}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">{"Unsolicited concept, not affiliated with Spendesk. Made for: Lead Product Designer. November 2026."}</p>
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
                  <BrowserShot src={src('s02')} alt={alts.s02} width={size.s02[0]} height={size.s02[1]} loading="eager" />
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
                {"In Spendesk, each supplier invoice becomes a payable. "}<ExtLink href={"https://helpcenter.spendesk.com/en/articles/12117431-guide-accounts-payable-with-spendesk"}>{"The accounts payable guide"}</ExtLink>{" shows payables moving through Review, Schedule, Confirm and History, with the invoice details filled in for the reviewer. "}<ExtLink href={"https://www.spendesk.com/platform/platform-releases/october-update-2026/"}>{"The October 2026 release page"}</ExtLink>{" says the Bookkeeping agent is available to customers in beta. In a marketing image of its panel, the agent marks a payable \"Passes review\" because it looks like similar past ones."}
              </p>
              <p>
                {"I worked from help centre images and that marketing image, without an account. The help centre images show sample data from 2021, so today's product may differ."}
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
                {"Spendesk already does part of this. Its "}<ExtLink href={"https://helpcenter.spendesk.com/en/articles/11100945-advanced-rule-based-automation-in-bookkeeping"}>{"article on rule-based automation"}</ExtLink>{" says fields filled by a rule carry a mark, conflicts between rules are shown, and rules can be switched off. The October page says the agent sorts payables into ready, needs attention and incomplete. The "}<ExtLink href={"https://www.spendesk.com/product/accounts-payable/"}>{"accounts payable page"}</ExtLink>{" and a "}<ExtLink href={"https://www.spendesk.com/blog/bookkeeping-automation/"}>{"blog post"}</ExtLink>{" promise an audit trail."}
              </p>
              <p>
                {"I could not find four things on any public page: a source for each field that names the past payables behind it, a correction whose reach the reviewer chooses, a list of what the agent has learned with undo, and a record for one invoice of which fields automation filled and which a person changed."}
              </p>
              <p>
                {"Customer evidence is thin, with no recent review complaining about the agent. The case rests on "}<ExtLink href={"https://career.spendesk.com/jobs/8209938-lead-product-designer"}>{"the posting for this role"}</ExtLink>{", which asks for AI and automation that people can see into, trust and control, and on the public panel, which says a payable looks like past ones without naming them."}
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
                  {"Every field the agent fills in says where its value came from. The reviewer chooses whether a correction covers this invoice only or future ones like it. What the agent has learned can be undone in one place, and each invoice keeps a record of who filled and who changed each field."}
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
              {"Dana Whitlock reviews supplier invoices at Halden & Pryce Ltd, a made-up company, on 30 November 2026."}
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
              src="/prototypes/spendesk-where-a-field-came-from/index.html"
              title={"Interactive prototype: where a field came from"}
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
                    {"This is a working prototype of the Review tab. Open the invoice that needs attention, see where the cost center came from, correct it and choose how far the correction reaches."}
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
              {"The Review list, the agent's panel, the robot mark and the audit log layout are rebuilt from the images. Everything else is new design. Spendesk's site uses Inter for body text, and Figtree stands in for its heading typeface. The company, people, suppliers, invoice, figures, dates, times and corrections are made up, as are the \"Move to Schedule\" step and how the agent decides it is unsure. The blog says corrections already shape the predictions, so some of this may exist in a form I could not see."}
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
