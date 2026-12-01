import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CalendarDays, CircleAlert, CircleCheck, Link2, Play, ShieldCheck, TriangleAlert } from 'lucide-react';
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
const IMG = '/images/zable-repayment-warning/screens';
const W = 720;
// Each screen keeps its own height, so no image is stretched or cropped.
const HEIGHTS: Record<string, number> = { r01: 1560, s01: 1690, s02: 1874, s03: 1560, s03b: 1560, s04: 1560, s05: 1560, s06: 2000, s07: 1560 };
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Zable home screen rebuilt from a public photograph, with the card balance, a Make a payment button, a loan row and a For you list above the tab bar",
  s01: "Home with a card tagged Action needed saying a repayment on 12 December will not go through, with the reason, the late fee and a Put it right button",
  s02: "The repayment screen showing £60.00 tagged Will not go through, the due date, the bank account, the problem, a note on the late fee and three ways to put it right",
  s03: "A screen saying what Zable will be able to see through the bank connection and for how long, with a Continue to Elmwood Bank button",
  s03b: "The same screen with a card saying Waiting for Elmwood Bank and asking the customer to approve the connection in the bank's app",
  s04: "A screen saying the repayment is ready, with a tick, the amount, the date and the account, when the connection was checked and when it runs out, and a Back to Home button",
  s05: "Home again with no warning and a line with a tick under the available amount saying the repayment is ready for 12 December",
  s06: "The date sheet over the Payments page, with the 28th of each month chosen, the next payment that does not change, the first payment on the new date and a Confirm button",
  s07: "A screen saying the repayment was not taken, tagged Not taken, with the late fee added so far at £0.00 and a Pay £60.00 now button",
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
  { title: "The warning.", body: "Under \"Make a payment\" on Home, a card tagged \"Action needed\" says \"Your £60.00 repayment on 12 December will not go through\". Two lines under it say the bank connection ended on 3 December and that a late fee of up to £12 could be charged. One button reads \"Put it right\".", ids: ["s01"] },
  { title: "What is wrong.", body: "The repayment screen shows £60.00, due Saturday 12 December 2026, from Elmwood Bank, account ending 4821. A note gives Zable's own rule: if at least the minimum payment is not paid by 12 December, a late fee of up to £12 could be charged. Three options follow: \"Reconnect your bank\", \"Use a debit card\" and \"Pay £60.00 now\".", ids: ["s02"] },
  { title: "Reconnecting.", body: "The screen says what Zable will be able to see: the account name and last four digits, and whether the account is open and able to take the repayment. The connection lasts until 4 March 2027 and can be ended at any time in Payments. The button reads \"Continue to Elmwood Bank\". A waiting card then asks the customer to approve the connection in the Elmwood Bank app.", ids: ["s03", "s03b"] },
  { title: "Ready.", body: "\"Your repayment is ready\" is followed by \"£60.00 will be taken on 12 December from the account ending 4821.\" Below it, the connection was checked on 4 December 2026, 14:32, and runs out on 4 March 2027. Zable will tell the customer on 25 February 2027, a week before.", ids: ["s04"] },
  { title: "Home again.", body: "The warning has gone. One line with a tick sits under the available amount: \"Repayment ready: £60.00 on 12 Dec\".", ids: ["s05"] },
];

const decisions = [
  "The warning on Home gives the amount, the date, the reason and the cost of leaving it, in Zable's own late fee wording.",
  "The fix ends with one sentence naming the payment, its date and the account.",
  "Repayment amounts and balances are dark green on white or near white, never on the yellow. Every status has an icon and a word as well as a colour.",
];

const tests = [
  "Do warnings like this cut failed repayments? Compare failure rates for customers who see one and customers who do not.",
  "Do customers know what a \"bank connection\" is? Ask a few to explain the s01 warning in their own words.",
  "How many days ahead should the check run? Try two lead times and count how many customers fix the problem before the due date.",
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
  s01: "Home. The repayment on 12 December will not go through. Tap Put it right.",
  s02: "What is wrong, what it could cost and three ways to fix it. Tap Reconnect your bank.",
  s03: "What Zable will be able to see, and for how long. Tap Continue to Elmwood Bank.",
  s03b: "Waiting for the bank to approve the connection.",
  s04: "Ready. One sentence names the payment, its date and the account.",
  s05: "Home again. The warning has gone. Tap the Repayment ready line.",
  s05p: "Payments. Tap Change the date.",
  s06: "Change the date. The next payment stays, and the 28th starts in January.",
  s07: "If nobody acts. The repayment was not taken, and no late fee is added if it is paid by 6pm on Sunday.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "What is wrong", icon: <TriangleAlert size={14} /> },
  { screen: "s03", label: "Reconnecting", icon: <Link2 size={14} /> },
  { screen: "s04", label: "Ready", icon: <ShieldCheck size={14} /> },
  { screen: "s05", label: "Home again", icon: <CircleCheck size={14} /> },
  { screen: "s06", label: "Change the date", icon: <CalendarDays size={14} /> },
  { screen: "s07", label: "If nobody acts", icon: <CircleAlert size={14} /> },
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

export default function CaseStudyZableRepaymentWarning() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing an early warning for card customers before a repayment fails" description="Unsolicited concept, not affiliated with Zable or Lendable. Days before a repayment, the app checks the paying account can take the money, and Home gives the reason and fixes if not." path="/for/zable" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing an early warning for card customers before a repayment fails</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Days before a repayment, the app checks the paying account can take the money, and Home gives the reason and fixes if not.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Zable or Lendable. Made for: Senior Product Designer. November 2026.</p>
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
                <Float amplitude={4} duration={7.5}><Shown id="s01" loading="eager" reveal={false} /></Float>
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
                On the <ExtLink href="https://zable.co.uk/cards">cards page</ExtLink>, Zable card customers set their own monthly repayment and repay from a connected bank account or a debit card. A late fee of up to £12 applies if at least the minimum payment is not paid by the due date. The account a repayment comes from is set under Card, then Payments, then Pay from (<ExtLink href="https://intercom.help/zable-60d36e39522b/en/articles/6047174-how-do-i-set-up-or-update-my-repayment-card">help article</ExtLink>).
              </p>
              <p>
                I worked from the help centre, the cards page, App Store images and one public <ExtLink href="https://images.ctfassets.net/tdief69ri2om/3DuRBZmHKaxizi2GC14e1z/cae259a519107cff6bee9cb1b62a4648/zable_rebranded_app.jpg">photograph of the Home screen</ExtLink>. I had no account, so I saw no repayment screen.
              </p>
              <div className="pt-4">
                <div className="mx-auto md:mx-0 max-w-[17rem]">
                  <Shown id="r01" />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
              <p>
                Zable already reminds customers before a repayment is taken (<ExtLink href="https://intercom.help/zable-60d36e39522b/en/articles/4366409-how-do-i-make-monthly-repayments">help article</ExtLink>). What I could not find on any public page is a check that the repayment can actually be taken, or any page on what happens when one fails.
              </p>
              <p>
                A few reviews in the UK <ExtLink href="https://itunes.apple.com/gb/rss/customerreviews/page=1/id=1445703716/sortby=mostrecent/json">App Store feed</ExtLink> show the cost. On 7 November a customer wrote that a direct debit failed and a £12 late fee followed. On 13 October another wrote that their repayment account expired and interest was charged. The feed holds 250 reviews from 25 September to 28 November 2026, and the app is rated 4.85 from 299,272 ratings. So these are a handful among very many, and Zable may already warn customers inside the app.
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
                  Days before each repayment, the app checks that the account it pays from can still take the money. If it cannot, Home says so, with the amount, the date and the reason. The customer can put it right in one of three ways. The fix ends with the app confirming the exact payment it will take.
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
              The example follows a made-up customer, JT, whose bank connection (the link that lets Zable take money from their account) ended on 3 December. Their £60.00 repayment is due on 12 December.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                That line opens Payments, where "Change the date" lets the customer pick the 28th of each month. The sheet says the next payment, on Saturday 12 December 2026, does not change, and that payments move to the 28th from Thursday 28 January 2027. A note says paying later in the month can change the interest on the balance.
              </p>
            )}
          >
            <div className={stripClass(1)}>
              <div className={stripItem}>
                <Shown id="s06" />
              </div>
            </div>
          </RailAside>
          <RailAside
            className="mt-10"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                If nobody acts, the repayment fails and is tagged "Not taken". The screen shows "Late fee added so far" as £0.00, and a row reads "No late fee if you pay by 6pm on Sunday 13 December". The main button is "Pay £60.00 now".
              </p>
            )}
          >
            <div className={stripClass(1)}>
              <div className={stripItem}>
                <Shown id="s07" />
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
              src="/prototypes/zable-repayment-warning/index.html"
              title="Interactive prototype: a repayment warning in the Zable app"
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
                    This is a working prototype of the Zable app. Open the warning, reconnect the bank and see the app confirm the payment it will take.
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
              Today's Home was rebuilt from one public photograph of the app, and its icons are my own drawings. The feature screens are my design. From Zable's public pages come the path Card, then Payments, the labels Pay from and Payment date, and the late fee of up to £12. In the real app the monthly amount sits under Card, then Settings, and I moved it onto Payments. Hanken Grotesk and Bricolage Grotesque stand in for Zable's typefaces. These are made up: the repayment check and the warning, a connection lasting until 4 March 2027, what Zable can see through it, the reminder a week before it runs out, a date change that starts after the next payment, and the line about interest on the date sheet. The last screen's rule, that no late fee is added if the customer pays by 6pm the next day, is a rule I am proposing. Zable's <ExtLink href="https://intercom.help/zable-60d36e39522b/en/articles/4366416-do-you-charge-fees">published rule</ExtLink> is that a late fee of up to £12 can be charged if at least the minimum payment is not paid by the due date. The customer, Elmwood Bank, the figures and the dates are made up. The logged-in app may already check repayments in ways I could not see.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
