import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CircleCheck, CircleHelp, Clock, Play, SearchCheck, ShieldCheck, Snowflake } from 'lucide-react';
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
const IMG = '/images/yonder-blocked-payment/screens';
const W = 720;
// Each screen keeps its own height, so no image is stretched or cropped.
const HEIGHTS: Record<string, number> = { r01: 1560, r02: 1560, s01: 1560, s02: 1560, s03: 1560, s04: 1560, s05: 1560, s06: 1560, s07: 1560 };
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Yonder home screen rebuilt from App Store images, with the money available, the month's balance, points, a nearest reward and the day's payments above the tab bar",
  r02: "A rent payment of £1,200.00 rebuilt from App Store images, with the points it earns and a slide to earn control",
  s01: "Home with a notice above the day's payments saying a payment was stopped in Lyon, with a Review this payment button, and Brasserie du Quai tagged Stopped with £55.20 struck through over €64.00",
  s02: "A sheet for the stopped payment at Brasserie du Quai, showing €64.00 and £55.20, the reason it was stopped, a slider to confirm it was you and a button saying this wasn't me",
  s03: "A screen saying the card is working again, with a tick, the payment to try once more and a note that card payments in France will not be stopped until Monday",
  s04: "Home after the payment went through, with Brasserie du Quai at £55.20 and 276 points earned, and the stopped attempt under it in grey, tagged as confirmed by you",
  s05: "A screen saying the card is frozen, with the time it was frozen, a new virtual card ready to add to the phone wallet, the payment marked as not yours and the time Yonder will write by",
  s05h: "Home after the payment was marked as not yours",
  s06: "A screen saying top-ups and withdrawals are on hold while a top-up is checked, with the time the member will hear by and three steps to finish",
  s07: "The account check marked In review, with two steps done, a review that has started, the time the member will hear by and a button to message the account checks team",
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
  { title: "The stop on Home.", body: "At 20:14 a notice sits above the day's payments: \"We stopped a payment in Lyon. Was it you?\" Its one button is \"Review this payment\". In Today, Brasserie du Quai is tagged \"Stopped\", with £55.20 struck through over €64.00.", ids: ["s01"] },
  { title: "The reason.", body: "A sheet shows €64.00 charged in euros and £55.20 in pounds, then the reason: \"This was your first card payment in France, so we stopped it to check with you.\" Below is the app's own slider, \"SLIDE IF THIS WAS YOU\", and a button, \"This wasn’t me\".", ids: ["s02"] },
  { title: "Card working again.", body: "After the slide, the screen says \"Your card is working again\" and \"Ask the restaurant to try the payment once more.\" A line says card payments in France won't be stopped until Monday 7 December, unless something looks unusual.", ids: ["s03"] },
  { title: "Paid.", body: "Today shows Brasserie du Quai at 20:16, £55.20, with \"276 points earned\". The stopped attempt sits under it in grey, tagged \"Stopped, then confirmed by you\".", ids: ["s04"] },
  { title: "This wasn't me.", body: "The first card reads \"Frozen at 20:19 on Friday\", and nothing can be charged to the card from then on. A new virtual card ending in 0184 is ready to add to the phone wallet. The payment is marked as someone else's, and Yonder will write by 12:00 on Saturday 5 December.", ids: ["s05"] },
];

const decisions = [
  "A stopped payment shows on Home within the same minute, with a reason the member can read.",
  "Confirming uses the app's own slide control, so a stray tap cannot clear a stopped payment.",
  "Every wait has a named time on it, such as 12:00 on Tuesday 8 December for the top-up check.",
];

const tests = [
  "Will members trust a request to confirm in the app, when the help centre says Yonder never phones to ask this? Show the notice to members and note who reads it as a scam.",
  "Which stops can a member clear alone? That is a risk decision for Yonder, so I would settle it with Yonder before testing.",
  "Do named times cut chats about account checks? Compare chat volume with and without the steps screen over a month.",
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
  s01: "Home. A payment was stopped a minute ago. Tap Review this payment.",
  s02: "The reason, in one sentence. Slide if it was you, or tap This wasn’t me.",
  s03: "The card is working again. Ask the restaurant to try once more.",
  s04: "Paid. The stopped attempt stays in the list, tagged.",
  s05: "It wasn't you. The card is frozen and a new virtual card is ready.",
  s05h: "Home afterwards. The payment is marked as not yours.",
  s06: "A longer check. Two steps to finish and a time you will hear by.",
  s07: "In review. Both steps done, and a way to message the team.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "The reason", icon: <CircleHelp size={14} /> },
  { screen: "s03", label: "Card working again", icon: <ShieldCheck size={14} /> },
  { screen: "s04", label: "Paid", icon: <CircleCheck size={14} /> },
  { screen: "s05", label: "This wasn't me", icon: <Snowflake size={14} /> },
  { screen: "s06", label: "A longer check", icon: <Clock size={14} /> },
  { screen: "s07", label: "In review", icon: <SearchCheck size={14} /> },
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

export default function CaseStudyYonderBlockedPayment() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a progress trail for customers waiting on an account review" description="Unsolicited concept, not affiliated with Yonder. An account review shows its steps and when the member will hear, and a stopped card payment is confirmed with one slide." path="/for/yonder" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing a progress trail for customers waiting on an account review</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                An account review shows its steps and when the member will hear, and a stopped card payment is confirmed with one slide.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Yonder. Made for: Product Designer. November 2026.</p>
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
                <ExtLink href="https://www.yonder.com">Yonder</ExtLink> issues credit and debit cards with a phone app, and members earn points to spend on rewards. The <ExtLink href="https://apps.apple.com/gb/app/yonder-rewards-cards/id1567607694">App Store listing</ExtLink> names real-time spend notifications and freezing the card. Its images show Home with the money available, the month's balance, points and the day's payments, and a rent payment confirmed with a slider. <ExtLink href="https://help.yondercard.com/en/collections/9610-sos-security">Yonder's help centre</ExtLink> tells a member who does not recognise a payment to freeze the card, then chat in the app or call support. It also says Yonder will never phone to ask a member to confirm transactions.
              </p>
              <p>
                I worked from the store images, the website and the help centre. I did not open the logged-in app, so transaction detail, the Account tab and the support chat were not seen.
              </p>
              <div className="pt-4">
                <div className="mx-auto md:mx-0 max-w-[26rem]">
                  <div className="grid grid-cols-2 gap-4">
                    <Shown id="r01" />
                    <Shown id="r02" delay={STEP} />
                  </div>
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
                Five UK App Store reviews from 2026 describe blocks with no reason and no way out. In one, payments abroad were blocked with no way to approve them, then the account was suspended until ID was checked again (3 June). Another member's card was blocked after a move within the UK, and they waited until Monday with no phone number to call (28 February). Others describe accounts frozen after a £3,000 transfer (10 November) and over a £300 balance (20 January), and a permanent block (7 May). The app is rated 4.80 from 2,767 ratings, so these are a small share of members.
              </p>
              <p>
                The help centre gives two causes for a declined first contactless payment, both about card set-up (<ExtLink href="https://help.yondercard.com/en/collections/9602-transactions">Transactions</ExtLink>). It says Yonder may refuse a top-up, which is money paid into the account from a bank (<ExtLink href="https://help.yondercard.com/en/articles/265825-is-the-top-up-on-my-account-instant">top-ups</ExtLink>). I found nothing public about Yonder telling a member in the app that it stopped a payment, or letting them confirm one there. Yonder may already ask "was this you?" in a notification, which I could not see.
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
                  When Yonder stops a card payment, Home shows it in the same minute with the reason. If it was the member, one slide confirms it and they can pay again straight away. If it was someone else, the card is frozen and a new virtual card, a card number held in the app, is ready. When a longer check is needed, the app shows the steps and when the member will hear.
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
              The example is a member in Lyon for a long weekend, from Friday 4 to Monday 7 December 2026.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                The last two screens are a separate case, opened directly. It has nothing to do with Friday's payment. On Monday the member tops up £3,000.00 from Alder Bank, and Yonder needs to check where the money came from. This takes longer than a slide, so the screen sets out what the member must do and when they will hear. Its headline reads "Top-ups and withdrawals are on hold while we check a top-up". The member tells Yonder where the money came from and uploads a bank statement by 17:00 on Monday 7 December, and will hear by 12:00 on Tuesday 8 December. Card payments still work in the meantime. On Tuesday the Account tab shows the check "In review" with both steps done, and a button, "Message the account checks team".
              </p>
            )}
          >
            <div className={stripClass(2)}>
              {['s06', 's07'].map((id, i) => (
                <div key={id} className={stripItem}>
                  <Shown id={id} delay={i * STEP} />
                </div>
              ))}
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
              src="/prototypes/yonder-blocked-payment/index.html"
              title="Interactive prototype: a blocked payment in the Yonder app"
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
                    This is a working prototype of the Yonder app. Review the stopped payment, slide to confirm it was you and see it go through, or say it wasn't you.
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
              The two screens of today's app are rebuilt from App Store images. Every feature screen is my design, made from the app's own parts. The colours come from Yonder's site, Figtree stands in for its typeface, Sofia Pro, and the photographs are from Pexels. The slide to confirm is a new step inside the app. The help centre says Yonder will never call to ask members to confirm transactions, and in this design nobody calls. These are invented: the reason shown for stopping the payment, every answer time, the account check steps, the hold on top-ups and withdrawals and what still works during it, and the rule about payments in France. So are the £6,000.00 credit limit behind the Home figures and the exchange rate of £0.8625 to the euro. Which stops a member may clear alone would be Yonder's risk decision. The member, the merchants, Alder Bank and the card are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
