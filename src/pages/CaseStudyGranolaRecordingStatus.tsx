import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CloudOff, CloudUpload, MicOff, PhoneCall, Play, CircleCheck, FileWarning, List } from 'lucide-react';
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
const IMG = '/images/granola-recording-status/screens';
const W = 1080;
const H = 2400;
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: 'The My notes list: upcoming meetings Harbor Dental onsite and Pricing review, then Marlow Freight call and Planning check-in, with an Ask anything bar and a pen button at the bottom',
  r02: 'A finished note titled Planning check-in with a short list of what shipped this week and next steps, and no status line above the text',
  s01: 'The Harbor Dental onsite note with a Recording card showing 18:24, a live level meter and the words Hearing the room, and a dark bar at the bottom with an End button',
  s02: 'The same note with a yellow card saying Nothing heard for 2 min, with advice to check that the microphone is not covered and that recording carries on',
  s03: 'The same note with a card saying Recording paused, that the phone was on a call and about 3 min 12 s was not recorded, and a Resume button',
  s04: 'The same note with a card listing four stages: Saved on this phone, Uploading with a bar at 21.7 of 38.4 MB, Writing notes and Ready',
  s05: 'The same note with a yellow card saying Waiting for a connection, the upload stopped at 21.7 of 38.4 MB, the recording is kept on the phone, and a Try now button',
  s06: 'The same note with a red card saying Notes could not be written, with the earlier stages ticked, and Try again and Report a bug buttons',
  s07: 'The same note with a card saying Ready and On all your devices, above the written notes',
  s07b: 'The same note after the card has folded away, leaving a small green tick beside the date, above the written notes',
  s08: 'The My notes list with a status under each note: Uploading with a bar, Waiting to upload, and Ready',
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
  { title: 'Recording.', body: 'Someone records an in-person meeting with Harbor Dental. The status line shows how long the recording has run and a live level meter. The meter moves with the sound, so they can see that the phone is hearing the room.', ids: ['s01'] },
  { title: 'Nothing heard.', body: 'If the phone hears nothing for two minutes, the line turns into a warning: "Nothing heard for 2 min". It suggests checking that the microphone is not covered. Recording carries on.', ids: ['s02'] },
  { title: 'Paused by a phone call.', body: 'While the phone is on a call, the recording pauses. Afterwards the line says when the call was and how much of the meeting was not recorded. It adds that Granola records only calls placed from its own dialer.', ids: ['s03'] },
  { title: 'Uploading.', body: 'When the meeting ends, the line opens into four stages: "Saved on this phone", "Uploading", "Writing notes" and "Ready". Each stage gets a tick when it is done. The upload stage shows how much has gone up, 21.7 of 38.4 MB, with a bar. Because the amount moves, a slow upload looks different from a stuck one.', ids: ['s04'] },
  { title: 'When a stage stops.', body: 'These two screens show a stage that has stopped. With no connection, the line says "Waiting for a connection". It says the recording is kept on the phone and offers "Try now". If the notes cannot be written, the line says so and offers "Try again" and "Report a bug".', ids: ['s05', 's06'] },
  { title: 'Ready.', body: 'When the notes are done, the line reads "Ready" and "On all your devices". It then folds away to a small tick beside the date. The notes list shows the same status under each note.', ids: ['s07', 's07b', 's08'] },
];

const decisions = [
  'The line always shows an amount that moves, such as the megabytes uploaded so far. The word "Uploading" on its own looks the same whether the upload is working or stalled.',
  'Every stopped state gives one reason and one main action. Nobody has to force close the app to find out what happened.',
  'The recording is kept on the phone until the notes exist. The engineering would have to keep that promise, and I do not know whether the app can do that today. One review describes a failed upload that could not be recovered.',
];

const tests = [
  'Does the app know enough to tell the truth? Check with engineering which of these states it can detect today: silence, an interrupting call, a stalled upload and notes that could not be written.',
  'Can people tell slow from stuck? On a deliberately slowed ("throttled") connection, show the upload stage with and without the amount, and ask people what they think is happening.',
  'Does the warning help or distract? Try the "Nothing heard" state in real in-person meetings and watch whether people notice it and what they do.',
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
  r01: 'The notes list today. Tap Harbor Dental onsite to start recording.',
  r02: 'A finished note today, with no status line.',
  s01: 'Recording. The meter moves while the phone hears the room. Tap End.',
  s02: 'Nothing heard for two minutes. The line warns and recording carries on.',
  s03: 'Paused by a phone call. The line says how much was missed. Tap Resume.',
  s04: 'Uploading. The amount moves, so slow and stuck look different.',
  s05: 'No connection. The recording is kept on the phone. Tap Try now.',
  s06: 'The notes could not be written. Tap Try again.',
  s07: 'Ready. The line folds away to a small tick.',
  s07b: 'Ready. The line has folded away to a small tick.',
  s08: 'The notes list, with a status on each note.',
};

const protoJumps = [
  { screen: 'r01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'Nothing heard', icon: <MicOff size={14} /> },
  { screen: 's03', label: 'Paused by a call', icon: <PhoneCall size={14} /> },
  { screen: 's04', label: 'Uploading', icon: <CloudUpload size={14} /> },
  { screen: 's05', label: 'No connection', icon: <CloudOff size={14} /> },
  { screen: 's06', label: 'Notes not written', icon: <FileWarning size={14} /> },
  { screen: 's07', label: 'Ready', icon: <CircleCheck size={14} /> },
  { screen: 's08', label: 'Notes list', icon: <List size={14} /> },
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

export default function CaseStudyGranolaRecordingStatus() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing Granola's recording status for people whose notes wait on a connection" description="Unsolicited concept, not affiliated with Granola. A status line under each note follows the recording from saved to ready, with a reason and one action if it stops." path="/for/granola" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing Granola's recording status for people whose notes wait on a connection</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                A status line under each note follows the recording from saved to ready, with a reason and one action if it stops.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Granola. Made for: Design Engineer. November 2026.</p>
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
                  <Float amplitude={4} duration={7.5}><Shown id="s01" loading="eager" reveal={false} /></Float>
                </Reveal>
                <Reveal delay={0.2} y={22} className="mt-6 md:mt-10">
                  <Float amplitude={5} duration={9} delay={1.2}><Shown id="s04" loading="eager" reveal={false} /></Float>
                </Reveal>
                <Reveal delay={0.3} y={22}>
                  <Float amplitude={4} duration={8.2} delay={2.4}><Shown id="s07" loading="eager" reveal={false} /></Float>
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
                On iPhone, Granola takes notes during in-person meetings. It also takes notes during outbound calls placed from its own dialer (<ExtLink href="https://docs.granola.ai/help-center/ios/getting-started">Getting started on iOS</ExtLink>). When a recording ends, the note goes through two states, which the help pages call "Uploading" and "Generating notes". Until that processing finishes, the help pages say, "the note only exists on your phone" (<ExtLink href="https://docs.granola.ai/help-center/ios/syncing-with-desktop">Syncing with desktop</ExtLink>).
              </p>
              <figure className="m-0 pt-4">
                <RevealGroup className="grid grid-cols-2 gap-4 max-w-xl">
                  <Shown id="r01" delay={0} />
                  <Shown id="r02" delay={STEP} />
                </RevealGroup>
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
                The help pages describe no progress and no error for those two states. So while a person waits, they cannot see how far the note has got or whether something has gone wrong. If a note seems stuck, the help pages say to wait a few minutes, force close the app and tap End again. If that fails, they say to contact support (<ExtLink href="https://docs.granola.ai/help-center/ios/notes-not-generating">Notes not uploading or generating</ExtLink>).
              </p>
              <p>
                The app is rated 4.9 on the App Store, so this touches a small share of people. Of the 50 most recent US reviews on 26 November 2026, eight describe a recording that failed, an upload that hung or notes that never appeared. One asks for a status bar, because the writer could not tell whether the upload was stuck or only slow. The uncertainty matters because these meetings cannot be held again.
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
                  Every note on iPhone carries one status line, under its title. The line says in plain words where the recording is, from the moment it starts until the notes are on all your devices. When a stage stops, the line gives the reason and one thing to do about it.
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
              The example follows one in-person meeting with Harbor Dental, a made-up company. The recording is 42 minutes long and 38.4 MB in size.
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
              src="/prototypes/granola-recording-status/index.html"
              title="Interactive prototype: where is my recording?"
              width={360}
              height={800}
              frame="phone"
              jumps={protoJumps}
              jumpsLabel="Jump to a state"
              captions={protoCaptions}
              initialScreen="r01"
              hints
              hint="Follow the orange hints inside the phone. Nothing is sent or stored."
              restartLabel="Start again"
              intro={
                <div className="space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                    This is a working prototype of the status line. Start a recording from the notes list and end it, or jump to any state.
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
                I'm Bukunmi Isijola, a product designer who also builds, working in Figma and in React and TypeScript. At Hobpay I owned design for a consumer fintech platform serving 10,000+ users and wrote front-end code for the web app. At Moolapay I cut the send flow from 7 steps to 3 by replacing blockchain terminology and interaction patterns with ones people already knew.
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
              The first two screens are rebuilt from Granola's iOS help image and App Store screenshots. The rest is my design. The iPhone app is behind a login, so Granola may already show more than its help pages describe. The design shows the state of a recording at each stage. The causes of the failures are unknown to me, and it leaves them alone. Assumptions: that the app can save audio on the phone as it records, that it is told when a phone call takes the microphone, and that a failed stage can be retried. Fraunces and Inter stand in for Granola's Quadrant and Melange. All names, meetings, times and file sizes are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
