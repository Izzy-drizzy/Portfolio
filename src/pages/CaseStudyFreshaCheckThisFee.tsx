import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CalendarCheck, CalendarDays, CircleMinus, CircleOff, Hourglass, Lock, Play, ReceiptText, UserCheck } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import StepRail, { RailAside } from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/fresha-check-this-fee/screens';
const W = 1080;
// Each screen keeps its own height, so no image is stretched or cropped.
const HEIGHTS: Record<string, number> = {"r01": 2340, "s01": 2340, "s02": 3351, "s03": 2946, "s04": 2787, "s05": 3471, "s06a": 3399, "s06b": 3789, "s07": 3603, "s08": 2340};
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "A calendar rebuilt from the Fresha App Store images, with a day of appointments in columns and the tab bar along the bottom",
  s01: "The calendar with a New client tag on appointments from new clients, including Daniel's haircut on Wednesday with a fee of £9.00",
  s02: "An appointment under a purple Confirmed band, with a fee card showing £9.00 as 20% of £45.00, when it will be charged, and the steps the client took from search to booking",
  s03: "An appointment from a new client with a card saying No fee and the route the client came by, from Instagram to the shop's own booking link",
  s04: "A screen to ask for a check on a £7.00 fee, with a list of reasons, a note field, three steps for what happens next and the date a reply is due",
  s05: "The appointment with a message that the fee is on hold and will not be charged while it is checked",
  s06a: "The answer when the fee is removed, with the £7.00 struck through and the month total changed from £20.00 to £13.00",
  s06b: "The answer when the fee stays, with what the decision rested on and a way to reach Support",
  s07: "A list of December fees under a purple summary card, with each sum, the fee expected from a later booking and the new clients who cost nothing",
  s08: "A month with no fees, with a note saying what will appear here",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Shown({ id, loading, delay, reveal, className }: { id: string; loading?: 'lazy' | 'eager'; delay?: number; reveal?: boolean; className?: string }) {
  return <PhoneShot src={src(id)} alt={alts[id]} width={W} height={HEIGHTS[id]} loading={loading} delay={delay} reveal={reveal} className={className} />;
}

const gridCols = (n: number) =>
  n >= 6 ? 'md:grid-cols-3' : n === 4 ? 'md:grid-cols-4' : n === 3 ? 'md:grid-cols-3' : n === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1';
const gridWidth = (n: number) =>
  n >= 6 ? 'md:max-w-4xl' : n === 4 ? 'md:max-w-4xl' : n === 3 ? 'md:max-w-3xl' : n === 2 ? 'md:max-w-xl' : 'md:max-w-[17rem]';
// Phone width: a swipeable strip inside its own box, with a spacer at each end so the first screen sits in the middle. md and up: a grid. The top and bottom padding leaves room for the lift and shadow.
const stripClass = (n: number) =>
  `flex gap-4 overflow-x-auto snap-x snap-mandatory pt-1 pb-3 before:shrink-0 before:content-[''] before:basis-[calc(50%_-_min(31%,8rem)_-_1rem)] md:before:hidden after:shrink-0 after:content-[''] after:basis-[calc(50%_-_min(31%,8rem)_-_1rem)] md:after:hidden md:overflow-visible md:grid ${gridCols(n)} ${gridWidth(n)}`;
const stripItem = 'w-[62%] max-w-[16rem] shrink-0 snap-center md:w-auto md:max-w-none md:shrink';

const steps: { title: string; body: string; ids: string[] }[] = [
  { title: "The calendar.", body: "On the calendar, appointments from new clients carry a \"New client\" tag. Daniel's haircut on Wednesday also shows his fee, £9.00.", ids: ["s01"] },
  { title: "An appointment with a fee.", body: "Opening Daniel's appointment shows a card for the new client fee. It gives the fee, £9.00, as 20% of £45.00, and says when it will be charged. Under it are the steps Daniel took to book: he searched the marketplace, opened the shop's profile and booked.", ids: ["s02"] },
  { title: "A new client with no fee.", body: "Ravi is also a new client. He found the shop through its Instagram and booked through its own booking link. So his card says \"No fee\" and shows that route.", ids: ["s03"] },
  { title: "This client was already mine.", body: "Omar's first booking on Fresha carries a £7.00 fee, but Marcus says Omar was already his client before the shop joined Fresha. Marcus taps \"This client was already mine\", picks that reason and adds a note. The screen says what happens next in three steps and gives the date he will hear by.", ids: ["s04"] },
  { title: "Being checked.", body: "Back on the appointment, a message says the fee is on hold. Marcus will not be charged while Fresha looks into it.", ids: ["s05"] },
  { title: "The answer.", body: "There are two possible answers. If Fresha removes the fee, the £7.00 is struck through and December's fee total goes from £20.00 to £13.00. If the fee stays, the screen says what the decision rested on and points to Fresha Support.", ids: ["s06a", "s06b"] },
  { title: "The month.", body: "One list shows all of December's new client fees, each with how it is worked out. Kofi's line-up cost £15.00, so the £4.00 minimum applies. The list also shows the fee expected from a later booking, and the new clients who cost nothing.", ids: ["s07"] },
];

const decisions = [
  "The fee is on the appointment before the day, so the owner sees it while there is still time to ask.",
  "New clients with no fee are marked too. When the owner can see which clients came through the shop's own link, the fees on the others are easier to believe.",
  "When a fee stays, the screen gives the facts behind the decision, and the route to Support is still there.",
];

const tests = [
  "Does seeing the fee before the appointment make it less of a surprise? Compare what owners say about fees with and without it.",
  "How many checks would owners ask for, and how many of them would be right? Run it with a small group of businesses and count both.",
  "Is a hold workable for Fresha's billing? That is a question for finance and support before any design goes further.",
];

const railSteps = steps.map((s) => ({
  key: s.title,
  text: (
    <p className="text-sm text-[var(--text-400)] leading-relaxed">
      <strong className="font-semibold text-[var(--text)]">{s.title}</strong> {s.body}
    </p>
  ),
  media: (
    <div className={stripClass(s.ids.length)}>
      {s.ids.map((id, i) => (
        <div key={id} className={stripItem}>
          <Shown id={id} delay={i * STEP} />
        </div>
      ))}
    </div>
  ),
}));

const protoCaptions: Record<string, string> = {
  s01: "The calendar. New clients carry a mark. Open Omar's appointment, or Daniel's.",
  s02: "The fee, how it is worked out, and the steps the client took.",
  s02b: "Omar's appointment. The fee is £7.00. Tap This client was already mine.",
  s03: "A new client with no fee, and the route they came by.",
  s04: "This client was already mine. Pick a reason and tap Send for checking.",
  s05: "Being checked. The fee is on hold. Tap See the answer.",
  s06a: "The answer: the fee is removed, and the month's total changes. Tap See fees this month.",
  s06b: "The answer: the fee stays, with what the decision rested on.",
  s07: "The month. Every fee and how it is worked out, and the new clients who cost nothing.",
  s08: "A month with no fees.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "A fee on the appointment", icon: <ReceiptText size={14} /> },
  { screen: "s03", label: "No fee", icon: <CircleOff size={14} /> },
  { screen: "s04", label: "This client was already mine", icon: <UserCheck size={14} /> },
  { screen: "s05", label: "Being checked", icon: <Hourglass size={14} /> },
  { screen: "s06a", label: "Fee removed", icon: <CircleMinus size={14} /> },
  { screen: "s06b", label: "The fee stays", icon: <Lock size={14} /> },
  { screen: "s07", label: "The month", icon: <CalendarDays size={14} /> },
  { screen: "s08", label: "No fees yet", icon: <CalendarCheck size={14} /> },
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
const bodyCol = 'lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed';

export default function CaseStudyFreshaCheckThisFee() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a way to question a new client fee for business owners" description="Unsolicited concept, not affiliated with Fresha. Each new client fee shows its working, and an owner can say the client was already theirs, so the fee waits for Fresha's answer." path="/for/fresha" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing a way to question a new client fee for business owners</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Each new client fee shows its working, and an owner can say the client was already theirs, so the fee waits for Fresha's answer.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Fresha. Made for: Product Designer. November 2026.</p>
            </Reveal>
            <Reveal delay={0.24}>
              <a href="#prototype" onClick={goToPrototype} className="inline-flex items-center gap-1.5 rounded text-sm text-[#F45D01] underline underline-offset-2 decoration-[#F45D01]/40 hover:decoration-[#F45D01] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]">
                Try the prototype
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:pl-10">
            <div className="relative mx-auto lg:mx-0 w-[62%] max-w-[17rem] px-1 pb-4">
              <Glow />
              <Reveal delay={0.1} y={22}>
                <Float amplitude={4} duration={7.5}><Shown id="s02" loading="eager" reveal={false} /></Float>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── What the product does today ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">What the product does today</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
<p>
                Clients can find and book businesses through Fresha's marketplace. A business on Fresha pays a one-time fee for each new client who finds it there. On the <ExtLink href="https://www.fresha.com/pricing">UK pricing page</ExtLink> that fee is 20% of the first appointment, with a minimum of £4. Returning clients are free.
              </p>
              <p>
                Fresha already shows where such a client came from. Its <ExtLink href="https://www.fresha.com/help-center/knowledge-base/billing-and-fees/101357-marketplace-new-client-fees">help article on new client fees</ExtLink> describes a "New Fresha Client" label on the appointment. It also describes a "client source" that opens the steps of the booking, and a line in the business wallet when the fee is charged. The same article says fees are non-refundable. A business that thinks a fee is wrong should check the client's journey and then contact Support for a review.
              </p>
              <figure className="m-0 pt-4">
                <div className="mx-auto max-w-[17rem] md:mx-0">
                  <Shown id="r01" />
                </div>
                <figcaption className="pt-3 text-xs text-[var(--text-500)] leading-relaxed">The calendar in Fresha's App Store images, rebuilt.</figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
<p>
                Twelve reviews of the business app in the App Store between July and November 2026 say a new client fee was charged for a client the owner believes was already theirs, or that the charge was not expected. Six are in the UK store and six in the US store. The app is rated 4.82, so they are a small minority.
              </p>
              <p>
                Fresha already keeps the evidence for each fee. What I could not find in public is the fee itself on the appointment before the day, with how it is worked out. I also could not find a way to ask for a check from that screen and see where the request stands. I have not seen the logged-in app, so some of this may already be there.
              </p>
              <p>
                The article also describes a rule change. Until 31 December 2026, the fee can apply when a client finds the business on the marketplace and then books through the business's own link. From 1 January 2027, the fee will depend only on where the client books. That should remove one cause of these reviews.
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
                  Each new client fee is shown on the appointment before it happens, in pounds, with how it is worked out and the steps the client took to book. From that screen the owner can say "This client was already mine". Fresha holds the fee while it checks, and the answer comes back on the appointment with the reason.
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
              The example is a barbershop owned by Marcus. He is looking at his appointments for Wednesday 16 December. Three of them are first bookings from new clients: Daniel, Ravi and Omar.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                A month with no fees says so, and explains what will appear there.
              </p>
            )}
          >
            <div className={stripClass(1)}>
              <div className={stripItem}>
                <Shown id="s08" />
              </div>
            </div>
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
              src="/prototypes/fresha-check-this-fee/index.html"
              title="Interactive prototype: check this fee"
              width={360}
              height={780}
              frame="phone"
              jumps={protoJumps}
              jumpsLabel="Jump to a state"
              captions={protoCaptions}
              initialScreen="s01"
              hint="Follow the orange hints inside the phone. Nothing is sent or stored."
              hints
              restartLabel="Start again"
              intro={
                <div className="space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                    This is a working prototype of the business app. Open an appointment, ask for a check on a fee, and see both answers.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users. I rebuilt its core transaction flows, and bill payment completion went from 45% to 85%. At Moolapay I designed a mobile cryptocurrency payments app and cut its send flow from 7 steps to 3.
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
              The first screen is rebuilt from an App Store image of the calendar, as far as it could be read. The rest is my design, and the appointment screens are built from small pictures in the help centre. These come from Fresha's public pages: the 20% fee and its £4 minimum, returning clients being free, the New Fresha Client label, the client source and its steps, and bookings through a business's own link carrying no fee. These are made up: asking for a check in the app, the hold on the fee, the reply within 5 working days, the fee being removed and the monthly list. Fresha's real policy is that fees are non-refundable and reviewed through Support, so the hold and the removal would be policy decisions for Fresha. Hanken Grotesk stands in for Fresha's typeface. The barbershop, its team, its clients, the prices and the dates are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
