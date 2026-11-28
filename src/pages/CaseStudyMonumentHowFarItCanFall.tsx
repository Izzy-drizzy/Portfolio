import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Play, Banknote, Landmark, TrendingDown, Mail, TriangleAlert, CircleCheck } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import StepRail from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/monument-how-far-it-can-fall/screens';
const W = 1080;
// Native height of each screen in px (all are 1080 wide). Each image is shown at its own ratio, never cropped or stretched.
const H: Record<string, number> = {
  r01: 2340, r02: 2340, s01: 2340, s02: 3120, s03: 2880, s04: 3180, s05a: 3030, s05b: 3030, s05c: 3030, s05d: 3030,
  s06: 3330, s07: 3390, s08: 2820, s09: 2880,
};
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "Monument's list of savings accounts rebuilt from the App Store images, with an illustration, a name and an arrow on each row",
  r02: "The top of an Easy Access Savings account in Monument's app, rebuilt from the App Store images, with the name, balance and rate centred on a teal header",
  s01: 'The home screen with a total balance of £380,000.00 on a teal header, Easy Access Savings at £60,000.00, Investments at £320,000.00, and under Discover more a card saying Borrow against your investments, up to £160,000 without selling',
  s02: 'The What you can borrow screen with £144,000 chosen, a cost of £768 a month, and a bar showing £80,000 before Monument gets in touch and £128,000 before the client needs to act',
  s03: 'The review screen with both levels in pounds and as a percentage fall, where the money goes, the risk warning in full and a Confirm button',
  s04: 'The loan screen with the headline Your portfolio can fall £80,000 before we get in touch, a bar in three colours, loan to value of 45% in small type and a Try a fall button',
  s05a: 'The Try a fall screen with a control of four stops, set to today, and a line saying nothing has fallen',
  s05b: 'The Try a fall screen with the control at down 20%, saying everything is still fine',
  s05c: 'The Try a fall screen with the control at down 28%, saying Monument writes and nothing is asked',
  s05d: 'The Try a fall screen with the control at down 42%, saying to repay £32,640 within 5 working days',
  s06: 'The notice: the portfolio is at £230,400, it has fallen, the client does not need to do anything, and £38,400 is left before they would',
  s07: 'The action needed screen with one amount, £32,640, one date, Monday 21 December 2026, the ways to pay starting with Easy Access Savings, and a box on what happens if nothing is done',
  s08: 'The repay from savings screen showing savings after, loan after and interest after, before confirming',
  s09: 'The confirmation that the loan now sits on the 60% line, so any further fall means another letter',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Shown({ id, loading, delay, reveal, className }: { id: string; loading?: 'lazy' | 'eager'; delay?: number; reveal?: boolean; className?: string }) {
  return <PhoneShot src={src(id)} alt={alts[id]} width={W} height={H[id]} loading={loading} delay={delay} reveal={reveal} className={className} />;
}

const gridCols = (n: number) =>
  n >= 6 ? 'md:grid-cols-3' : n === 4 ? 'md:grid-cols-4' : n === 3 ? 'md:grid-cols-3' : n === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1';
const gridWidth = (n: number) =>
  n >= 6 ? 'md:max-w-4xl' : n === 4 ? 'md:max-w-4xl' : n === 3 ? 'md:max-w-3xl' : n === 2 ? 'md:max-w-xl' : 'md:max-w-[17rem]';
// Phone width: a swipeable strip inside its own box, with a spacer at each end so the first screen sits in the middle. md and up: a grid. Screens differ in height, so they line up at the top.
const stripClass = (n: number) =>
  `flex gap-4 items-start overflow-x-auto snap-x snap-mandatory pt-1 pb-3 before:shrink-0 before:content-[''] before:basis-[calc(50%_-_min(31%,8rem)_-_1rem)] md:before:hidden after:shrink-0 after:content-[''] after:basis-[calc(50%_-_min(31%,8rem)_-_1rem)] md:after:hidden md:overflow-visible md:grid ${gridCols(n)} ${gridWidth(n)}`;
const stripItem = 'w-[62%] max-w-[16rem] shrink-0 snap-center md:w-auto md:max-w-none md:shrink';

const steps: { title: string; body: string; ids: string[] }[] = [
  { title: 'The offer.', body: 'The accounts screen gains an Investments row at £320,000 and a card: borrow up to £160,000 without selling.', ids: ['s01'] },
  { title: 'What you can borrow.', body: 'The client picks £144,000. The screen gives the cost as £768 a month and says £320,000 stays invested. A bar shows the two distances: £80,000 before Monument gets in touch, £128,000 before the client needs to act.', ids: ['s02'] },
  { title: 'Review.', body: 'Both levels appear again in pounds and as a percentage fall, with where the money goes and the risk warning in full, before Confirm.', ids: ['s03'] },
  { title: 'The loan.', body: 'The headline on the loan is "Your portfolio can fall £80,000 before we get in touch". Loan to value is there in small type, at 45%, with a line on what it means.', ids: ['s04'] },
  { title: 'Try a fall.', body: 'A control with four stops. At 20% down everything is still fine. At 28% Monument writes and nothing is asked. At 42% the screen says to repay £32,640 within 5 working days. Each stop links to the message the client would get.', ids: ['s05a', 's05b', 's05c', 's05d'] },
  { title: 'The notice.', body: 'The portfolio is at £230,400. The screen says it has fallen and that the client does not need to do anything, then gives the £38,400 left before they would.', ids: ['s06'] },
  { title: 'Action needed.', body: 'One amount and one date: repay £32,640 by Monday 21 December 2026. The ways to pay start with Easy Access Savings, where the money already is. A box says what happens if nothing is done by that date.', ids: ['s07'] },
  { title: 'Repaying from savings.', body: 'Before confirming, the client sees savings after, loan after and interest after. The confirmation says the loan now sits on the 60% line, so any further fall means another letter.', ids: ['s08', 's09'] },
];

const decisions = [
  'Pounds come first. Loan to value stays on the screen in small type, with a sentence that says what it is.',
  'The client can read the notice and the request to act before they borrow. Try a fall links to both.',
  'The repayment screen says that the smallest repayment leaves no room before the next notice. The client can then choose to repay more.',
];

const tests = [
  'Do clients read the two distances correctly? Show the loan screen, ask what happens if the portfolio falls to £230,000, and count the right answers.',
  'Does trying a fall change what people borrow? Compare the amounts chosen with and without it.',
  'Does the risk wording still do its job in this layout? Sit down with compliance and with clients, and check that the warning is read and understood before Confirm.',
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
  r01: "Monument's savings screens in the App Store images, rebuilt.",
  r02: "Monument's savings screens in the App Store images, rebuilt.",
  s01: 'The offer on the accounts screen. Tap Borrow against your investments.',
  s02: 'What you can borrow, with both distances in pounds. Tap Review.',
  s03: 'Review. Both levels again, before Confirm.',
  s04: 'The loan. The headline is how far the portfolio can fall. Tap Try a fall.',
  s05a: 'Try a fall. Drag the control or tap a stop.',
  s05b: 'Down 20%. Everything is still fine.',
  s05c: 'Down 28%. Monument writes and nothing is asked. Tap See what we would send.',
  s05d: 'Down 42%. The screen says how much to repay and by when.',
  s06: 'The notice. Nothing to do yet, and how much room is left. Tap the example to see the day you would have to act.',
  s07: 'Action needed. One amount, one date and the ways to pay. Tap From Easy Access Savings.',
  s08: 'Repaying from savings. What changes, before confirming.',
  s09: 'Repaid. The loan now sits on the 60% line.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'What you can borrow', icon: <Banknote size={14} /> },
  { screen: 's04', label: 'The loan', icon: <Landmark size={14} /> },
  { screen: 's05a', label: 'Try a fall', icon: <TrendingDown size={14} /> },
  { screen: 's06', label: 'The notice', icon: <Mail size={14} /> },
  { screen: 's07', label: 'Action needed', icon: <TriangleAlert size={14} /> },
  { screen: 's09', label: 'Repaid', icon: <CircleCheck size={14} /> },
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

export default function CaseStudyMonumentHowFarItCanFall() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="How far it can fall" description="An unsolicited concept for Monument's lending against investments. Not affiliated with Monument Bank." path="/for/monument" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">How far it can fall</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                An unsolicited concept for Monument's lending against investments. Not affiliated with Monument Bank.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Made for: Product Design Lead, Investment-Backed Lending. November 2026.</p>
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
                <Float amplitude={4} duration={7.5}><Shown id="s04" loading="eager" reveal={false} /></Float>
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
                Monument's app today is for savings. Three of its screens can be seen in the <ExtLink href="https://apps.apple.com/gb/app/monument-bank/id1556211953">App Store images</ExtLink>: the list of savings accounts, the start of opening an account, and the top of an account's detail.
              </p>
              <p>
                Lending against investments is on the way. Monument hired a <ExtLink href="https://www.monument.co/blog/xavier-de-pauw-joins-monument-as-director-of-lending">Director of Lending in May 2026</ExtLink>, and the post gives Lombard-style lending as the direction. A <ExtLink href="https://alternativecreditinvestor.com/2025/02/25/monument-bank-and-firenze-ink-160m-lombard-lending-partnership/">partnership article from February 2025</ExtLink> describes loans from £25,000 with the collateral valued daily. The posting for this role says the product is being built and names four journeys: finding it, understanding what you can borrow, drawing down, and managing the loan as markets move.
              </p>
              <figure className="m-0 pt-4">
                <RevealGroup className="grid grid-cols-2 items-start gap-4 max-w-xl">
                  <Shown id="r01" delay={0} />
                  <Shown id="r02" delay={STEP} />
                </RevealGroup>
                <figcaption className="mt-3 text-xs text-[var(--text-500)]">Monument's savings screens in the App Store images, rebuilt.</figcaption>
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
                No lending screen and no investments screen is public, so there is nothing to fix. I picked the hardest of the four journeys in the posting, which is the loan while markets move.
              </p>
              <p>
                A loan like this is usually explained with loan to value. That number goes up when the portfolio goes down, and few clients outside the industry think in it. What a client wants to know is how far their investments can fall before the bank asks them for anything.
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
                  The loan screen says in pounds how far the portfolio can fall before Monument gets in touch, and how far before the client has to act. The client can try a fall and see the result before it happens. When the day comes, the screen gives one amount, one date and the ways to pay, starting with the client's own Monument savings.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className={sectionClass}>
          <Reveal><h2 className="text-2xl font-medium mb-12">How it works</h2></Reveal>
          <StepRail steps={railSteps} />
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
              src="/prototypes/monument-how-far-it-can-fall/index.html"
              title="Interactive prototype: how far it can fall"
              width={360}
              height={780}
              frame="phone"
              jumps={protoJumps}
              jumpsLabel="Jump to a state"
              captions={protoCaptions}
              initialScreen="s01"
              hint="Tap the buttons inside the phone. Nothing is sent or stored."
              restartLabel="Start again"
              intro={
                <div className="space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                    This is a working prototype of the loan. Borrow, try a fall, read the notice, or jump to the day the client has to act.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users. I rebuilt its core transaction flows, and bill payment completion went from 45% to 85%. I also wrote the design system used across the whole product. At Moolapay I designed a mobile cryptocurrency payments app and cut its send flow from 7 steps to 3.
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
              The first two screens are rebuilt from Monument's App Store images, as far as they could be read. Everything else is my design. Every lending rule on these screens is made up: borrowing up to 50% of the portfolio, the levels at 60% and 75%, the 5 working days and the 6.4% rate. The £25,000 minimum is from the February 2025 article. The Investments row is made up too, because investments have not launched. Monument's own team will know the real rules, and the design would change to fit them. The amber and red on the bar are mine, since the brand has no warning colours in public. Source Serif 4 and DM Sans stand in for Monument's typefaces. All people, balances and dates are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
