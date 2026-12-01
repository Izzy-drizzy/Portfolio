import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CheckCheck, CircleCheck, Clock, FileText, Flag, Inbox, Play, SlidersHorizontal } from 'lucide-react';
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
const IMG = '/images/duffel-assistant-record/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 1800],
  r02: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 1960],
  s03: [2880, 1800],
  s04: [2880, 2000],
  s05: [2880, 1800],
  s05b: [2880, 1800],
  s06: [2880, 1960],
  s07: [2880, 2020],
  s08: [2880, 1800],
};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: 'Three phone screens of the Duffel Assistant: a list of trips, one trip with its flight details, and a chat where an automated reply quotes a refund with Cancel flight, Keep flight and I want to speak with someone buttons',
  r02: 'An order page in a dashboard for Northgate Travel: the order number, the journey details, one passenger and a summary panel showing the status Confirmed',
  s01: 'The Assistant tab: a yellow banner saying one conversation is waiting for you, filters for each state, and a table of three conversations with what was asked, what the Assistant did and the state of each',
  s02: 'A finished record for Daniel Okoye: the chat as the traveller saw it on the left, and five steps on the right, each with a time, a Mark as wrong button and a line saying what it was based on',
  s03: 'A record waiting for the seller: four steps so far, the last one stopped because the refund is over the limit, with a box listing what the Assistant will do if approved and Approve cancellation, Decline and Hand to Duffel support buttons',
  s04: 'The same record after approval: seven steps, with a step showing the approval by Hannah Brooks and the time, the order cancelled and the traveller told',
  s05: 'The Rules tab: five kinds of action, each set to Do it, Ask us first or Hand to Duffel support, with a refund limit of 250 pounds on cancelling a refundable flight',
  s05b: 'The Rules tab after a change: cancelling a refundable flight is now set to Ask us first, with a note saying it changed from a step Hannah Brooks marked wrong',
  s06: 'A dialog titled Mark this step as wrong over the record: step 5, a box saying what should have happened, and two ticked options, Fix it for this traveller and Ask us first next time',
  s07: 'The record after marking: a Marked wrong label, two purple notes saying the case is with Duffel travel support and the rule has changed, and step 5 shown in red with the reason',
  s08: 'The Assistant tab for a team with no conversations yet: a message saying Nothing to review yet and a link to set what the Assistant can do on its own',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'The Assistant tab.', body: 'Hannah sees three conversations, each with a state. One was "Done by the Assistant", one is "Waiting for you" and one is "With Duffel support".', ids: ['s01'] },
  { title: 'The record.', body: 'She opens the finished one, a cancellation for Daniel Okoye. On the left is the chat as the traveller saw it. On the right are the five steps the Assistant took. Each step has its time and what it was based on, down to the airline\'s fare conditions and how the refund was worked out.', ids: ['s02'] },
  { title: 'Waiting for you.', body: "A second traveller, Amara Lewis, wants to cancel. Her refund would be £642.30, which is over Northgate's £250.00 limit, so the Assistant stopped and asked Hannah. The record says why it stopped and what it will do if she approves. It also shows what the traveller has been told meanwhile.", ids: ['s03'] },
  { title: 'After approval.', body: 'Hannah approves. The record carries on with her name and the time. Then the order is cancelled and the traveller is told.', ids: ['s04'] },
  { title: 'Rules.', body: 'The Rules tab has one row for each kind of action. Each row is set to "Do it", "Ask us first" or "Hand to Duffel support". The rows that move money also have a limit.', ids: ['s05'] },
  { title: 'Mark as wrong.', body: 'Back on Daniel\'s record, Hannah marks step 5, the cancellation, as wrong. Daniel was travelling on a client booking, and Northgate checks with the client before any cancellation. She ticks two options. "Fix it for this traveller" sends the record to Duffel support. "Ask us first next time" changes the rule for cancelling a refundable flight.', ids: ['s06', 's07', 's05b'] },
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
  'Every step says what it was based on. A seller cannot trust or correct an action without the reason.',
  "The seller's own rules decide when the Assistant stops. When it stops, the traveller is told plainly that a person is checking.",
  "A correction does two jobs. It gets the traveller's case to a person, and it changes what happens next time.",
];

const tests = [
  'Which actions do sellers want to approve themselves? Interview support leads at sellers of different sizes. Ask where they would set each rule, and whether five rows is the right list.',
  'Can a seller follow the record? Give support leads a finished record with one planted mistake and see whether they find the step and mark it.',
  'What does waiting cost the traveller? In a pilot, measure how long approvals take. Then test what the traveller should be told while they wait.',
];

const protoCaptions: Record<string, string> = {
  s01: 'The Assistant tab. Every conversation the Assistant handled. Open a row to read its record.',
  s02: 'A finished record. Each step says what it was based on. Step 5 can be marked as wrong.',
  s03: 'Waiting for you. The refund is over the limit, so the Assistant stopped. Click Approve cancellation.',
  s04: "After approval. The record carries on with Hannah's name and the time.",
  s05: 'Rules. Each kind of action is set to Do it, Ask us first or Hand to Duffel support.',
  s06: 'Mark as wrong. Say what should have happened and choose what to do about it.',
  s07: 'After marking. Duffel support has the record and the rule has changed.',
  s08: 'Nothing waiting. A team with no conversations yet.',
  r02: 'The order page as the dashboard shows it today.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'The record', icon: <FileText size={14} /> },
  { screen: 's03', label: 'Waiting for you', icon: <Clock size={14} /> },
  { screen: 's04', label: 'After approval', icon: <CircleCheck size={14} /> },
  { screen: 's05', label: 'Rules', icon: <SlidersHorizontal size={14} /> },
  { screen: 's06', label: 'Mark as wrong', icon: <Flag size={14} /> },
  { screen: 's07', label: 'After marking', icon: <CheckCheck size={14} /> },
  { screen: 's08', label: 'Nothing waiting', icon: <Inbox size={14} /> },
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

export default function CaseStudyDuffelAssistantRecord() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing approval rules for the Duffel Assistant, for support teams answering to travellers" description="Unsolicited concept, not affiliated with Duffel. The Assistant waits for approval where the seller's rules say so, and a new tab lists each step it took with its reason." path="/for/duffel" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing approval rules for the Duffel Assistant, for support teams answering to travellers</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                The Assistant waits for approval where the seller's rules say so, and a new tab lists each step it took with its reason.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Duffel. Made for: Senior Product Designer. November 2026.</p>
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
                The Duffel Assistant is a component that a travel seller puts inside its own site or app. It shows travellers their trips and lets them manage their flights and stays. When it cannot do something itself, the guide says: "Where an automation is not available they can connect to our team of travel support specialists" (<ExtLink href="https://duffel.com/docs/guides/integrating-the-duffel-assistant">Integrating the Duffel Assistant</ExtLink>).
              </p>
              <p>
                In the guide's own picture, an automated reply quotes a refund and offers three buttons: "Cancel flight", "Keep flight" and "I want to speak with someone". When a traveller sends a new message, the seller gets a webhook, an automatic notice sent to its own system. The seller can also pass a summary and an issue type when a conversation is handed over.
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
                The guide describes no place where the seller can read what the Assistant said or did for one of its travellers. The webhook carries a user id and a resource id. Yet travellers hold the seller to account for a cancellation or a refund. From what is public, the seller cannot see how that decision was made.
              </p>
              <p>
                Duffel's posting for this role describes the same need. It asks for patterns for when the support agent acts, asks, escalates or defers. It also asks for tools that let businesses review and correct what the agent does for them. So Duffel has very likely started on this. What follows is one way it could work.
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
                  A new Assistant tab in the seller's Duffel dashboard. It lists every conversation the Assistant handled and shows each one step by step, with the reason for each step. Where the seller's own rules say so, the Assistant stops and waits for the seller's approval. The seller can also mark any step as wrong.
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
              The example follows Hannah, support lead at Northgate Travel, a made-up travel seller that uses the Assistant. Northgate's rules let the Assistant cancel a refundable flight on its own when the refund is up to £250.00.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                A team with no conversations yet sees the message "Nothing to review yet", with a link to the rules.
              </p>
            )}
          >
            <Screen id="s08" />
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
              src="/prototypes/duffel-assistant-record/index.html"
              title="Interactive prototype: what the Assistant did"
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
                    This is a working prototype of the Assistant tab. Open a record, approve the one that is waiting, or jump to any step.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Artbox Studio I'm building an AI assistant that replies to new enquiries, asks each business's own qualifying questions, books appointments into its calendar and hands over to a person when it should. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 "no contact form" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users.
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
              The first screen is rebuilt from the picture in Duffel's Assistant guide, and the second from a dashboard screenshot in its getting-started guide. The rest is my design. The dashboard is behind a login, and the screenshot may show an older version. The guide does not say what powers the automated replies, so linking the posting's support product to the Assistant is my inference. The screens say "the Assistant" and "Automated", as the guide does. Guesses and stand-ins: the Assistant tab itself, the state names, the list of rules and their limits, and Inter standing in for Duffel's typefaces. All people, companies, orders, prices and times on my screens are made up, including Northgate Travel and Meridian Air.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
