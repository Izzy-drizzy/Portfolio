import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlarmClock, ArrowDown, ChartColumn, CircleCheck, Landmark, Play, Route, Send, TriangleAlert, UserPlus } from 'lucide-react';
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
const IMG = '/images/letly-where-the-rent-is/screens';
const W = 1080;
// Each screen keeps its own height, so no image is stretched or cropped.
const HEIGHTS: Record<string, number> = {"s01": 2628, "s01b": 2481, "s01c": 2340, "s02": 2340, "s03": 2340, "s04": 2340, "s05": 2340, "s06a": 2340, "s06b": 2544, "s07": 2367, "s08": 2532};
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  s01: "The landlord account home with a balance of £2,112.00, a card saying December rent is in the account and nothing is needed, and earlier months below",
  s01b: "The home screen on 3 January with a card saying January rent is late",
  s01c: "The home screen after the withdrawal, with a balance of £0.00 and a note that the payment is on its way",
  s02: "December as a line of four steps, each with its date, with the fee in pounds and a note that the fee falls on 1 February 2027",
  s03: "January rent is late, with the later steps greyed and three short blocks saying what happened, what Letly is doing and what the landlord needs to do",
  s04: "January recovered, with the line complete, the reminder kept in the record and a balance of £4,224.00",
  s05: "The withdraw screen with the full balance, the account ending 4417, when it should arrive and the charge",
  s06a: "The withdrawal on its way, shown as its own line of steps",
  s06b: "A delayed withdrawal, with a message that the money has left the balance once and will not be sent twice",
  s07: "The year, with rent collected, fees and the amount paid out, and the next fee change in pounds",
  s08: "A new landlord with a balance of £0.00, the date the first rent is due and a preview of the steps that will appear",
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
  { title: "Home.", body: "The landlord's balance is £2,112.00. The card under it says December's rent is in the account and nothing is needed. Earlier months are listed below.", ids: ["s01"] },
  { title: "A month as a line.", body: "Opening December shows the month as four steps in a line, each with its date: rent due, tenant paid, Letly's fee of £288.00, and £2,112.00 in the account. The fee step says this is 12.0% of the rent, including VAT. A note says the fee falls to 8.4% on 1 February 2027.", ids: ["s02"] },
  { title: "Rent is late.", body: "On 3 January the rent has not come in, and the home screen says January's rent is late. In January's line, the steps stop at \"Tenant has not paid yet\". The later steps are greyed out, and show the amounts they will have once the rent arrives. Below the line, three short blocks say what happened, what Letly is doing and what the landlord needs to do, which is nothing.", ids: ["s01b", "s03"] },
  { title: "Recovered.", body: "The tenant pays on 6 January. January's line is now complete, and the reminder Letly sent stays in the record. The balance is £4,224.00, which is December's rent and January's together.", ids: ["s04"] },
  { title: "Withdraw.", body: "The landlord withdraws all £4,224.00 to their bank account ending 4417. Before confirming, they see when it should arrive and the charge.", ids: ["s05"] },
  { title: "On its way, or delayed.", body: "The withdrawal gets its own line of steps. If the bank has not confirmed in time, the screen says the money has left the balance once and will not be sent twice. It also says when Letly will check again. Meanwhile the home screen shows £0.00, with the payment on its way.", ids: ["s06a", "s06b", "s01c"] },
  { title: "The year.", body: "This screen shows the rent collected, the fees and the amount paid to the landlord over the tenancy year. It also gives the next fee change in pounds.", ids: ["s07"] },
];

const decisions = [
  "Every fee is shown in pounds beside its percentage, both for the month and for the year.",
  "When a step is late, for rent or for a withdrawal, the screen answers the same questions in the same order.",
  "The balance counts only money that has arrived. Letly's public card says \"Current Balance\". Mine says \"Available balance\", so rent that is still on its way is never shown as money the landlord can withdraw.",
];

const tests = [
  "Can a landlord tell from the home screen whether they need to do anything? Show it to them for five seconds and ask.",
  "How does \"You do not need to do anything\" read on the fifth day of late rent? Test the wording with landlords who have had a late payment.",
  "Do landlords think about fees by the month or by the year? See which screen they go to when asked what Letly cost them.",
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
  s01: "Home. December's rent is in the account and nothing is needed. Open December, or go to 3 January.",
  s01b: "3 January. January's rent is late. Open it.",
  s01c: "Home after the withdrawal. £0.00, with the payment on its way.",
  s01d: "7 January. The rent has arrived. Open January, or withdraw.",
  s02: "A month as a line. Four steps, each with its date, and the fee in pounds.",
  s03: "Rent is late. What happened, what Letly is doing and what you need to do.",
  s04: "Recovered. The line completes and keeps the reminder in the record.",
  s05: "Withdraw. Where it goes, when it should arrive and the charge.",
  s06a: "On its way. The withdrawal has its own line of steps.",
  s06b: "Delayed. The money has left the balance once and will not be sent twice.",
  s07: "The year. Rent collected, fees and the amount paid out.",
  s08: "A new landlord. The first due date and a preview of the steps.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "A month as a line", icon: <Route size={14} /> },
  { screen: "s03", label: "Rent is late", icon: <AlarmClock size={14} /> },
  { screen: "s04", label: "Recovered", icon: <CircleCheck size={14} /> },
  { screen: "s05", label: "Withdraw", icon: <Landmark size={14} /> },
  { screen: "s06a", label: "On its way", icon: <Send size={14} /> },
  { screen: "s06b", label: "Delayed", icon: <TriangleAlert size={14} /> },
  { screen: "s07", label: "The year", icon: <ChartColumn size={14} /> },
  { screen: "s08", label: "A new landlord", icon: <UserPlus size={14} /> },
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

export default function CaseStudyLetlyWhereTheRentIs() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing Letly's late rent step for landlords waiting on a withdrawal" description="Unsolicited concept, not affiliated with Letly or Aravis. Each month's rent is one line of steps to the landlord's account, and a late step says what happened and what Letly is doing." path="/for/letly" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing Letly's late rent step for landlords waiting on a withdrawal</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Each month's rent is one line of steps to the landlord's account, and a late step says what happened and what Letly is doing.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Letly or Aravis. Made for: Product Designer. November 2026.</p>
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
                Letly lets and manages homes for London landlords. On the <ExtLink href="https://letly.ai/service/managed">Managed service</ExtLink>, the rent flows through an account the landlord has with Letly, and Letly chases the tenant when rent is late. The fee is 10% of the monthly rent plus VAT. The <ExtLink href="https://letly.ai/pricing">pricing page</ExtLink> says it falls by 30% on every tenancy anniversary. The <ExtLink href="https://letly.ai/service/secured">Secured page</ExtLink> shows the one part of the account that is public: a balance with a Withdraw button.
              </p>
              <p>
                The job posting is for Aravis, the financial product Letly is building. It lists accounts and payments among its areas. It asks for costs that people can understand, and for product states they can understand too, including errors, delays and recovery.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
<p>
                No public page shows what a landlord sees inside the account. A landlord opens it with one question in mind: has the rent come in, and when can I have it? The harder moments are the ones the posting names: the rent is late, or a withdrawal has not reached the landlord's bank.
              </p>
              <p>
                No screen of the account is public, so nothing here is rebuilt from Letly's own screens. Letly may well have designed all of this already.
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
                  Each month's rent is shown as one line of steps, from the day it is due to the day it is paid to the landlord. The fee is on that line in pounds. When a step is late, the screen says what happened, what Letly is doing and whether the landlord needs to do anything.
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
              The example follows one landlord. Each month, £2,112.00 of rent reaches their account after Letly's fee of £288.00. December is a normal month. In January the rent is late, and after it arrives the landlord withdraws the money.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                Before any rent has arrived, a new landlord sees a balance of £0.00, the date the first rent is due, and a preview of the steps that will appear.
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

        {/* ── More than one tenancy ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">More than one tenancy</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
              <p>
                The example has one home and one tenant. A landlord may let several homes, and I do not know how Letly's account shows that today.
              </p>
              <p>
                In this concept the home screen would still open with one available balance, the total across all the homes. Under it, each home would have its own card with this month's status, and a home with late rent would sit at the top.
              </p>
              <p>
                Each tenancy would keep its own line of steps for every month. Letly's fee falls on each tenancy's anniversary, so two homes can be on different rates, and each line would show its own fee in pounds. The year screen would give the totals for all the homes and for each one. I have not drawn these screens.
              </p>
            </Reveal>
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
              src="/prototypes/letly-where-the-rent-is/index.html"
              title="Interactive prototype: where the rent is"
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
                    This is a working prototype of the landlord account. Open a month, move the date on to see the rent arrive late, withdraw, or jump to any state.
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
              Every screen is my design. These come from Letly's public pages: the fee and how it falls, the Withdraw button, the shape of the balance card, the black, white and grey palette and the gradient on the main button. The balance card was read from the page's code, so how it looks here is my reading of it. Inter stands in for Letly's typeface. These are made up: the reminder on the second day, the phone call on the sixth, bank confirmation within two hours, the trace and the next check, a £0.00 charge and same-day withdrawals. All people, addresses, amounts and dates are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
