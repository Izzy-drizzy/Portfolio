import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CameraOff, Clock, Focus, IdCard, Replace, RotateCcw, Sun } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import Pill from '../components/concept/Pill';
import StepRail from '../components/concept/StepRail';
import BankSwitch from '../components/concept/BankSwitch';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/engine-id-photo/screens';
const W = 1080;
const H = 2400;
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

interface Shot { id: string; alt: string; caption?: string; icon?: ReactNode }

const shots: Record<string, Shot> = {
  r01: { id: 'r01', alt: 'Salt sign-up screen titled Business terms, with two ticked agreements and a Next button' },
  r02: { id: 'r02', alt: 'Salt sign-up screen titled Acknowledgments, with two unticked statements and a disabled Next button' },
  s01: { id: 's01', alt: 'Photograph your ID screen with a drawing of an ID card and a choice of ID card or passport' },
  s02: { id: 's02', alt: 'Camera screen with a frame to fit the whole ID card in and a note to hold steady' },
  s03: { id: 's03', alt: 'Failed photo screen saying there is glare on the photo, with a tip and three ways on', caption: 'Glare', icon: <Sun size={13} /> },
  s04: { id: 's04', alt: 'Failed photo screen saying the photo is blurred, with a tip and three ways on', caption: 'Blurred photo', icon: <Focus size={13} /> },
  s05: { id: 's05', alt: 'Failed photo screen saying the card was not recognised, with the passport as the main button', caption: 'Card not recognised', icon: <IdCard size={13} /> },
  s06: { id: 's06', alt: 'Failed photo screen saying the camera stopped responding, with a restart camera button', caption: 'Camera stopped responding', icon: <CameraOff size={13} /> },
  s07: { id: 's07', alt: 'Sheet titled Choose a document, listing ID card, passport and I don\'t have one with me, with passport selected', caption: 'Choose a document' },
  s07b: { id: 's07b', alt: 'The same sheet with I don\'t have one with me selected and a button to save and finish later', caption: 'Nothing to hand' },
  s08: { id: 's08', alt: 'Passport checked confirmation screen with a tick and a Continue button', caption: 'Passport checked' },
  s09: { id: 's09', alt: 'Saved screen showing two of five steps done, the date progress is kept until and where the reminder will go', caption: 'Saved' },
  s10: { id: 's10', alt: 'Welcome back screen listing the five steps, with the ID document step saying the photo did not work last time', caption: 'Welcome back' },
  s15: { id: 's15', alt: 'Moonmeadow Bank, photograph your ID screen in cream and indigo with ID card, passport and driving licence' },
  s11: { id: 's11', alt: 'Moonmeadow Bank, failed photo screen saying there is glare on the photo' },
  s12: { id: 's12', alt: 'Moonmeadow Bank, choose a document sheet with four options' },
  s16: { id: 's16', alt: 'Moonmeadow Bank, passport checked confirmation screen' },
  s13: { id: 's13', alt: 'Moonmeadow Bank, saved screen with the date progress is kept until' },
  s14: { id: 's14', alt: 'Moonmeadow Bank, welcome back screen listing the five steps' },
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Shown({ shot, loading, delay, reveal, className }: { shot: Shot; loading?: 'lazy' | 'eager'; delay?: number; reveal?: boolean; className?: string }) {
  return (
    <PhoneShot
      src={src(shot.id)}
      alt={shot.alt}
      width={W}
      height={H}
      caption={shot.caption}
      icon={shot.icon}
      loading={loading}
      delay={delay}
      reveal={reveal}
      className={className}
    />
  );
}

const gridCols = (n: number) =>
  n >= 6 ? 'md:grid-cols-3' : n === 4 ? 'md:grid-cols-4' : n === 3 ? 'md:grid-cols-3' : n === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1';
// Narrow the grid when there are few screens so each phone stays a sensible size.
const gridWidth = (n: number) =>
  n >= 6 ? 'md:max-w-4xl' : n === 4 ? 'md:max-w-4xl' : n === 3 ? 'md:max-w-3xl' : n === 2 ? 'md:max-w-xl' : 'md:max-w-[17rem]';
// Phone width: a swipeable strip inside its own box, with a spacer at each end so the first screen sits in the middle. md and up: a grid. The top and bottom padding leaves room for the lift and shadow.
const stripClass = (n: number) =>
  `flex gap-4 overflow-x-auto snap-x snap-mandatory pt-1 pb-3 before:shrink-0 before:content-[''] before:basis-[calc(50%_-_min(31%,8rem)_-_1rem)] md:before:hidden after:shrink-0 after:content-[''] after:basis-[calc(50%_-_min(31%,8rem)_-_1rem)] md:after:hidden md:overflow-visible md:grid ${gridCols(n)} ${gridWidth(n)}`;
const stripItem = 'w-[62%] max-w-[16rem] shrink-0 snap-center md:w-auto md:max-w-none md:shrink';

const steps: { title: string; body: string; ids: string[] }[] = [
  { title: 'Before the camera.', body: 'The customer chooses which document to photograph, an ID card or a passport, and reads one tip on taking the photo. Then the camera opens.', ids: ['s01', 's02'] },
  {
    title: 'A failure with a name.',
    body: 'If the photo fails, the screen says why. Four causes each get their own screen and their own tip: glare, a blurred photo, a card that isn\'t recognised on the second try, and a camera that stopped responding. Every one of them says "Your details from steps 1 and 2 are saved."',
    ids: ['s03', 's04', 's05', 's06'],
  },
  { title: 'Another document.', body: 'If the customer taps "Use a different document", a sheet opens with the documents they can use instead. The passport is offered as usually the quickest. The sheet also has "I don\'t have one with me", which saves their progress for later.', ids: ['s07', 's07b', 's08'] },
  { title: 'Finish later.', body: 'If the customer taps "Finish later", their progress is saved. The screen shows the date it is kept until and where the reminder will be sent.', ids: ['s09'] },
  { title: 'Welcome back.', body: 'When the customer comes back, the screen lists the five steps. The ID document step says the photo didn\'t work last time.', ids: ['s10'] },
];

const secondBank = {
  title: 'A second bank.',
  body: 'These are the same screens in the look of an invented client bank, Moonmeadow Bank. Only the brand settings change: colours, typefaces, corners and the list of documents.',
  // Salt look first, Moonmeadow Bank second, the same moment in each.
  pairs: [['s01', 's15'], ['s03', 's11'], ['s07', 's12'], ['s08', 's16'], ['s09', 's13'], ['s10', 's14']],
};

const decisions = [
  'Each failure gets its own screen. A plain "try again" helps little when the cause is a worn card or a frozen camera. After two failed card photos, the passport becomes the main button.',
  'When the camera stops responding, the screen says the fault is on the app\'s side. It also says that nothing the customer entered was lost.',
  'There is no error red. The badges that mark a problem use the same black as the buttons. That keeps the screens in Salt\'s look, and a second bank can change the colours without redrawing anything.',
];

const tests = [
  'Does each tip lead to a good second photo? Give people a real phone and a worn card. Cause each failure on purpose and watch the second attempt.',
  'Does offering the passport after two tries feel helpful or pushy? Run both versions with a small group and ask afterwards.',
  'Do people come back, and when? Check the bank\'s own data on returning customers before settling how long progress is kept and when the reminder goes.',
];

const railSteps = [
  ...steps.map((s) => ({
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
            <Shown shot={shots[id]} delay={i * STEP} />
          </div>
        ))}
      </div>
    ),
  })),
  {
    key: secondBank.title,
    text: (
      <p className="text-sm text-[var(--text-400)] leading-relaxed">
        <strong className="font-semibold text-[var(--text)]">{secondBank.title}</strong> {secondBank.body}
      </p>
    ),
    media: (
      <BankSwitch
        label="Second bank"
        options={['Salt', 'Moonmeadow Bank']}
        defaultIndex={1}
        width={W}
        height={H}
        moments={secondBank.pairs.map(([a, b]) => ({ srcs: [src(a), src(b)], alts: [shots[a].alt, shots[b].alt] }))}
        gridClassName={stripClass(6)}
        itemClassName={stripItem}
        align="end"
        className={gridWidth(6)}
      />
    ),
  },
];

const protoCaptions: Record<string, string> = {
  s01: 'Before the camera. Pick a document and read the tip.',
  s02: 'The camera is simulated. Tap the shutter or wait a moment.',
  s03: 'Glare. The screen names the problem and gives one tip.',
  s04: 'Blurred photo. The screen names the problem and gives one tip.',
  s05: 'Second failed card photo. The passport is now the main button.',
  s06: "Camera stopped responding. The screen says the fault is on the app's side.",
  s07: 'Another document. The passport is offered as the quickest.',
  s07b: 'Another document. The passport is offered as the quickest.',
  s08: 'The document is checked. The selfie video comes next and is outside this concept.',
  s09: 'Finish later. Progress is saved, with the date it is kept until.',
  s10: 'Welcome back. The ID step says the photo did not work last time.',
  end: 'End of the concept.',
};

const protoJumps = [
  { screen: 's03', label: 'Glare', icon: <Sun size={14} /> },
  { screen: 's04', label: 'Blurred photo', icon: <Focus size={14} /> },
  { screen: 's05', label: 'Card not recognised', icon: <IdCard size={14} /> },
  { screen: 's06', label: 'Camera stopped responding', icon: <CameraOff size={14} /> },
];

const protoBrands = [{ id: 'salt', label: 'Salt' }, { id: 'moon', label: 'Moonmeadow Bank' }];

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

export default function CaseStudyEngineIdPhoto() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing options after a failed ID photo for new bank customers" description="Unsolicited concept, not affiliated with Engine by Starling or Starling Bank. When an ID photo fails, the app says what went wrong and offers three ways on: try again, use another document or finish later." path="/for/engine" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing options after a failed ID photo for new bank customers</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                When an ID photo fails, the app says what went wrong and offers three ways on: try again, use another document or finish later.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Engine by Starling or Starling Bank. Made for: Senior Product Designer, Engine by Starling. November 2026.</p>
            </Reveal>
            <Reveal delay={0.24}>
              <a href="#prototype" onClick={goToPrototype} className="inline-flex items-center gap-1.5 rounded text-sm text-[#F45D01] underline underline-offset-2 decoration-[#F45D01]/40 hover:decoration-[#F45D01] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]">
                Try the prototype
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-7 lg:pl-10">
            <div className="relative max-w-2xl px-1 pb-4">
              <Glow />
              <div className="relative grid grid-cols-3 gap-3 md:gap-5">
                <Reveal delay={0.1} y={22}>
                  <Float amplitude={4} duration={7.5}><Shown shot={shots.s03} loading="eager" reveal={false} /></Float>
                </Reveal>
                <Reveal delay={0.2} y={22} className="mt-6 md:mt-10">
                  <Float amplitude={5} duration={9} delay={1.2}><Shown shot={shots.s07} loading="eager" reveal={false} /></Float>
                </Reveal>
                <Reveal delay={0.3} y={22}>
                  <Float amplitude={4} duration={8.2} delay={2.4}><Shown shot={shots.s09} loading="eager" reveal={false} /></Float>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ── What the product does today ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">What the product does today</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                Engine is Starling's banking platform, which Starling sells to other banks. Its mobile SDKs are ready-made app parts that a bank builds into its own app. Engine says they "include all UI, UX and customer journeys", with "branding overrides for colours, fonts and images" (<ExtLink href="https://enginebystarling.com/mobile-sdks/">Mobile SDKs</ExtLink>). Onboarding, the sign-up a new customer goes through to open an account, is one of those journeys. Salt in Romania is one of the banks that runs on Engine (<ExtLink href="https://enginebystarling.com/case-studies/salt/">Salt case study</ExtLink>).
              </p>
              <figure className="m-0 pt-4">
                <RevealGroup className="grid grid-cols-2 gap-4 max-w-xl">
                  <Shown shot={shots.r01} delay={0} />
                  <Shown shot={shots.r02} delay={STEP} />
                </RevealGroup>
                <figcaption className="text-xs text-[var(--text-500)] mt-3">Salt's sign-up today, rebuilt from its public video</figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                The ID photo step is not public, so I can't show how it handles a failed photo today. The one dated report I found is from Mobilissimo on 8 April 2024. It said sign-up in the Salt Bank app stalled at the ID card photo, and that customers were told to use a passport (<ExtLink href="https://mobilissimo.ro/stiri-diverse/ti-se-blocheaza-aplicatia-salt-bank-in-momentul-in-care-incerci-sa-te-inregistrezi-iata-cum-poti-ocoli-blocajul-in-cazul-trimiterii-fotografiei-cu-ci-ul">article, in Romanian</ExtLink>). A failed photo is the point where a new customer either finds another way through or gives up. The same step ships to every bank on the platform.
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
                  When the ID photo fails, the app says what went wrong and gives one tip. Then it offers three ways to carry on: try again, use a different document, or finish later with progress saved.
                </p>
              </Reveal>
              <RevealGroup className="mt-8 flex flex-wrap gap-3">
                <Reveal delay={0}><Pill icon={<RotateCcw size={14} />}>Try again</Pill></Reveal>
                <Reveal delay={STEP}><Pill icon={<Replace size={14} />}>Use a different document</Pill></Reveal>
                <Reveal delay={STEP * 2}><Pill icon={<Clock size={14} />}>Finish later</Pill></Reveal>
              </RevealGroup>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className={sectionClass}>
          <Reveal><h2 className="text-2xl font-medium mb-4">How it works</h2></Reveal>
          <Reveal delay={0.08}>
            <p className="mb-12 max-w-2xl text-sm text-[var(--text-400)] leading-relaxed">
              The example follows a new customer signing up in the Salt Bank app. Sign-up has five steps: your details, address, ID document, selfie video and setting a PIN. The customer has done the first two and is now on step 3, the photo of their ID.
            </p>
          </Reveal>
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
                  {/* The highlight is its own layer, so only opacity changes on hover */}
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
              src="/prototypes/engine-id-photo/index.html"
              title="Interactive prototype: when the ID photo fails"
              width={360}
              height={800}
              frame="phone"
              brands={protoBrands}
              defaultBrand="salt"
              brandsLabel="Look"
              jumps={protoJumps}
              jumpsLabel="Show a failure"
              captions={protoCaptions}
              initialScreen="s01"
              hints
              hint="Follow the orange hints inside the phone. Nothing is sent or stored."
              restartLabel="Start again"
              intro={
                <div className="space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                    This is a working prototype of the flow. The camera is simulated and every card photo fails on purpose, so you can try each way to carry on: try again, use a different document, or finish later.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users, and bill payment completion moved from 45% to 85%. At Moolapay I cut the send flow from 7 steps to 3 by replacing blockchain terminology and interaction patterns with ones people already knew.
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
              Two screens are rebuilt from Salt's own public video. Every screen in the ID photo step is my own design, built from parts of those real screens, because nothing public shows that step. The product may already handle some of this where I can't see it. The 30 day hold on saved progress, the reminder date and the tips are my own product choices, since Salt's real retention rules and accepted documents are not public. All names, dates, numbers and the document drawing are made up. Moonmeadow Bank is invented and imitates no real bank.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
