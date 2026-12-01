import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Play, CircleHelp, ListChecks, ImageOff, Camera, Hourglass, CircleCheck, UserRound, CalendarClock, ShieldAlert } from 'lucide-react';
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
const IMG = '/images/viber-money-that-waits/screens';
const W = 1080;
const H = 2340;
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: 'A Viber chat rebuilt from the App Store images, with a few messages and a message bar at the bottom',
  s01: 'The chat with Nikos, with a payment bubble saying €200.00 is waiting for you, seven days left, and a Finish verification button',
  s02: 'A sheet titled Why your €200.00 is waiting, with one bar showing €40 received, this payment of €200 and a limit of €120, and a See what is left button',
  s03: 'A list of verification steps with four ticked and three left: a photo of your ID, a selfie and your details, with the waiting €200.00 at the top',
  s03b: 'The same list with two steps left, after the ID photo is done',
  s04: 'The camera screen for the photo of your ID, with a frame to line the card up in and a shutter button',
  s05: 'A screen saying the photo was not accepted, with one reason, two tips and a Retake button',
  s05b: 'The camera screen for the selfie, with an oval frame and a shutter button',
  s05c: 'A summary of the details to check, with a button to send them for checking',
  s06: 'A screen saying the details are being checked, that the €200.00 is still waiting and that Eleni can see that',
  s07: 'The chat with the payment now reading You received €200.00, and the wallet showing €240.00 and the new limit',
  s08: "Eleni's side, with her payment shown as waiting for Nikos to verify, the date it returns to her and a way to cancel",
  s09a: "Nikos's chat after seven days, with a message saying the money went back",
  s09b: "Eleni's chat after seven days, with a message saying the money is back with her",
  s10: 'A screen saying the check did not pass and the €200.00 is still waiting, with two buttons: Use another document and Let the payment return',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Shown({ id, loading, delay, reveal, className }: { id: string; loading?: 'lazy' | 'eager'; delay?: number; reveal?: boolean; className?: string }) {
  return <PhoneShot src={src(id)} alt={alts[id]} width={W} height={H} loading={loading} delay={delay} reveal={reveal} className={className} />;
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
  { title: 'The payment in the chat.', body: 'In Nikos\'s chat, the payment reads "€200.00 is waiting for you". Under it he sees that he has 7 days left, and one button, "Finish verification".', ids: ['s01'] },
  { title: 'Why it is waiting.', body: 'The button opens a sheet. A bar puts three figures side by side: the €40 he has received, this payment of €200, and his limit of €120. The sheet also says the money goes back to Eleni on Mon 14 Dec if he does not finish.', ids: ['s02'] },
  { title: 'What is left.', body: 'The next screen lists the verification steps. The four that Nikos did when he opened the wallet are already ticked. Three are left: a photo of his ID, a selfie and a few details about him.', ids: ['s03'] },
  { title: 'A photo that is not accepted.', body: 'His first photo of his ID is too blurred to read. The screen gives one reason, two tips and a Retake button. On every step, the waiting €200.00 stays at the top of the screen.', ids: ['s04', 's05'] },
  { title: 'The rest of the steps.', body: 'His second photo is accepted, and the list drops to two steps. He takes the selfie, then checks his details and sends them for checking.', ids: ['s03b', 's05b', 's05c'] },
  { title: 'Checking.', body: 'The screen says his details are being checked. It also says the €200.00 is still waiting, and that Eleni can see that.', ids: ['s06'] },
  { title: 'Received.', body: 'When the check passes, the payment in the chat changes to "You received €200.00". His wallet shows €240.00 and his new limit of €4,500 a month.', ids: ['s07'] },
];

const decisions = [
  'The waiting payment stays in view through every verification step, because it is the reason Nikos is there.',
  'Each person is told what the other can see.',
  'When something fails, the screen gives one reason and one next step. It also says what the failure means for the money.',
];

const tests = [
  'Does a waiting payment bring more people through full verification than a failed one does? Compare how many finish verification in each case.',
  "Do senders trust a payment that waits? Test the wording on Eleni's side with people who send money often. Also test whether seven days is the right length.",
  'Where do people leave verification when money is waiting? Watch each step and see whether the ID photo is still the hardest one.',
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
  r01: 'A Viber chat today, rebuilt from the App Store images.',
  s01: "The payment in Nikos's chat. It is waiting. Tap Finish verification.",
  s02: 'Why it is waiting. Three figures on one bar. Tap See what is left.',
  s03: 'What is left. Three steps, with the waiting payment at the top.',
  s04: 'Photo of your ID. Tap the shutter.',
  s05: 'The photo was not accepted. One reason and two tips. Tap Retake.',
  s03b: 'Two steps left. The ID photo is done.',
  s05b: 'The selfie. Tap the shutter.',
  s05c: 'Check your details, then send them for checking.',
  s06: 'Checking. The payment is still waiting and Eleni can see that.',
  s07: 'Received. The wallet shows the new limit.',
  s08: "Eleni's side. She can see why it is waiting and when it comes back.",
  s09a: 'Seven days passed. Nikos is told the money went back.',
  s09b: 'Seven days passed. Eleni has the money back.',
  s10: 'The check did not pass. The payment is still waiting, and Nikos has two options.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'Why it is waiting', icon: <CircleHelp size={14} /> },
  { screen: 's03', label: 'What is left', icon: <ListChecks size={14} /> },
  { screen: 's05', label: 'Photo not accepted', icon: <ImageOff size={14} /> },
  { screen: 's05b', label: 'Selfie', icon: <Camera size={14} /> },
  { screen: 's06', label: 'Checking', icon: <Hourglass size={14} /> },
  { screen: 's07', label: 'Received', icon: <CircleCheck size={14} /> },
  { screen: 's08', label: "Eleni's side", icon: <UserRound size={14} /> },
  { screen: 's09a', label: 'Seven days pass', icon: <CalendarClock size={14} /> },
  { screen: 's10', label: 'Check not passed', icon: <ShieldAlert size={14} /> },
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

export default function CaseStudyViberMoneyThatWaits() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing verification from a chat message for recipients with a payment waiting" description="Unsolicited concept, not affiliated with Rakuten Viber. A payment over a new wallet's limit waits while the recipient verifies from a chat message, then arrives or returns to the sender." path="/for/viber" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing verification from a chat message for recipients with a payment waiting</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                A payment over a new wallet's limit waits while the recipient verifies from a chat message, then arrives or returns to the sender.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Rakuten Viber. Made for: Product Designer (Mobile Native B2C). November 2026.</p>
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
                Viber Pay is a wallet inside Viber. A new wallet starts with a short verification. It can then receive up to €120 and spend up to €120, for up to 30 days. Full verification raises each limit to €4,500 a month (<ExtLink href="https://help.viber.com/hc/en-us/articles/9820267499421-Payment-limits-on-Viber-Pay">Payment limits on Viber Pay</ExtLink>).
              </p>
              <p>
                Money can be sent from a chat. If the person receiving it has no wallet yet, the payment waits. They see a message in the chat asking them to activate their wallet. They have seven days to do it, and the sender can cancel the payment in that time (<ExtLink href="https://help.viber.com/hc/en-us/articles/9820168047645-Send-and-receive-money-on-Viber-Pay">Send and receive money on Viber Pay</ExtLink>).
              </p>
              <figure className="m-0 pt-4">
                <div className="mx-auto max-w-[17rem] md:mx-0">
                  <Shown id="r01" />
                </div>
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
                The help centre lists the reasons a payment can fail. One of them is that the recipient has already reached their payment limit (<ExtLink href="https://help.viber.com/hc/en-us/articles/9755602605469-Viber-Pay-transaction-statuses">Viber Pay transaction statuses</ExtLink>). A person with no wallet gets seven days to claim the money. A person with a new wallet at its €120 limit gets a failed payment. The second person is the closer of the two to receiving it, because they have one thing left to do: finish verification.
              </p>
              <p>
                That limit does not clear with time. The help centre says no more transactions go through once it is reached. So finishing verification is the only way that person can receive the money.
              </p>
              <p>
                Viber Pay is not offered in the UK, so I worked from the help centre's text. It does not say what happens when a payment would take someone past a limit they have not yet reached. I have assumed that payment fails in the same way.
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
                  A payment that would take a new wallet past its €120 limit waits for the recipient. They finish verification from the payment's own message in the chat, and the money arrives as soon as the check passes. Both people are told why it is waiting.
                </p>
              </Reveal>
              <Reveal delay={0.16} className="mt-8 max-w-2xl space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
                <p>
                  Seven days is the longest the payment waits. The money moves as soon as the check passes, whichever day that is. If the recipient has not finished by the seventh day, the money goes back to the sender. I chose seven days because Viber already gives that long to a person with no wallet.
                </p>
                <p>
                  A fully verified wallet at its €4,500 limit is a different case, and this concept does not cover it. That person has already finished verification. The help centre gives their limit per month. A payment over it should wait until the allowance resets and then arrive without the recipient doing anything. If the reset is the next day, the money arrives the next day. I have not designed those screens.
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
              The example follows two people. Eleni sends Nikos €200.00. Nikos has a new wallet with a limit of €120, and he has already received €40 of it. So this payment would take him past his limit.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                Eleni sees the same payment in her own chat. It says the payment is waiting for Nikos to verify his identity, and that it returns to her on Mon 14 Dec if he does not. She can also cancel it. If the seven days pass, each of them gets a message saying the money has gone back. If the check fails because his document has expired, the screen says the €200.00 is still waiting. It gives him two options: use another document, or let the payment return.
              </p>
            )}
          >
            <div className={stripClass(4)}>
              {['s08', 's09a', 's09b', 's10'].map((id, i) => (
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
              src="/prototypes/viber-money-that-waits/index.html"
              title="Interactive prototype: money that waits"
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
                    This is a working prototype of the payment in Nikos's chat. Finish verification step by step, or jump to any state.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users. I rebuilt its core transaction flows, and bill payment completion went from 45% to 85%. At Moolapay I designed a mobile cryptocurrency payments app for underserved Nigerian users and cut its send flow from 7 steps to 3.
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
              The first screen is rebuilt from a Viber chat in the App Store images, as far as it could be read. Everything else is my design. No Viber Pay screen was used as a reference, so the Pay parts are built from the help centre's text and may look different from the real ones. The limits, the seven days and the reasons verification fails come from the help centre. These are my assumptions: that a payment over the limit fails today, that the payment provider would allow it to wait, that the sender could cancel it while it waits, which details a new wallet has already collected, and that the €4,500 limit starts again each month. All people, amounts and dates are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
