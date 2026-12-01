import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRightLeft, AudioLines, CircleCheck, Clock, Copy, MicOff, Play, SearchX, SquareCheck } from 'lucide-react';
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
const IMG = '/images/beam-check-before-you-copy/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  s01: [2880, 3000],
  s02: [2880, 1800],
  s03: [2880, 1800],
  s04: [2880, 1800],
  s05: [2880, 2840],
  s06: [2880, 3000],
  s07: [2880, 1800],
  s08: [2880, 2400],
  s09: [2880, 1800],
};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  s01: 'The draft note for a review visit with Mrs Pearce: a dark bar saying 3 statements to check before you copy with a Start checking button, twelve timed statements with three marked in place, and a recording panel listing the three flags',
  s02: 'A statement that differs from the recording: the note saying two falls this month beside the transcript at 14:32, with options to change the note, keep it with a reason or remove it',
  s03: 'A statement not found in the recording: the note saying no concerns about her medication, a line saying medication is not mentioned in the 34 minutes, and a list of what the recording does cover',
  s04: 'A statement that is hard to hear: a waveform with 21:10 to 22:40 marked, the transcript showing its best attempt in lighter type, and options to keep, change or remove the statement',
  s05: 'The note after checking: what changed is shown in the note, a check record says who checked, when and what was changed, removed and kept, and Copy note is the main action',
  s06: 'The note with another statement opened, showing the moment in the recording it came from',
  s07: 'The note after copying, ready to paste into the case record, with the check record offered as one line to copy',
  s08: 'A note with nothing flagged: a line saying so and that the note still needs reading through',
  s09: 'A recording too poor to draft from: a line on what could be heard and three ways on',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'The draft.', body: "Beam Notes has drafted Hannah's note from the recording. The note has twelve statements, each with the time in the recording it came from. A bar above the note says three statements should be checked before she copies it. Each of the three is marked in place. One differs from the recording, one was not found in it and one is hard to hear.", ids: ['s01'] },
  { title: 'Differs from the recording.', body: 'The note says Mrs Pearce had two falls this month. Beside it is the transcript at 14:32. There, Mrs Pearce says she had one fall, last month. Hannah can change the note to match the recording. She can also keep the statement and say why, or remove it.', ids: ['s02'] },
  { title: 'Not found in the recording.', body: 'The note says there are no concerns about her medication. The screen says medication is not mentioned anywhere in the 34 minutes of recording, and it lists what the recording does cover. Hannah can remove the statement. She can also keep it and say where it comes from, for example the medication chart.', ids: ['s03'] },
  { title: 'Hard to hear.', body: "The statement about who does Mrs Pearce's shopping comes from a stretch of the recording where a kettle is boiling. The waveform, a picture of the sound, marks 21:10 to 22:40. The transcript shows its best attempt at those words in lighter type. Hannah can listen to that stretch, then keep the statement, change it or remove it.", ids: ['s04'] },
  { title: 'Checked.', body: 'Once all three are checked, the note shows what changed. A check record beside it says who checked, when, and what was changed, removed and kept. "Copy note to the case record" is now the main button.', ids: ['s05'] },
  { title: 'Copied.', body: 'The note is ready to paste into the case record. The check record can also be copied, as one line.', ids: ['s07'] },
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
  { id: 's06', text: 'Any other statement in the note opens the moment in the recording it came from.' },
  { id: 's08', text: 'When nothing is flagged, the note says so. It also says the note still needs reading through.' },
  { id: 's09', text: 'When a recording is too poor to draft a note from, the screen says what could be heard. It offers three options: try another recording, write the note by hand or listen to the recording.' },
];

const decisions = [
  'The screens say what was found in the recording. They never say a statement is true.',
  'The worker can always keep a statement. When they do, the check record shows it was their decision and their reason.',
  'Each kind of flag has a word and an icon as well as a colour. The visit itself is ordinary, and nothing on the screens is there for effect.',
];

const tests = [
  'Do flags make workers check the rest of the note less? Compare how much of the note they read with and without them.',
  'Are three flags the right number? Find the point where workers start to dismiss them.',
  'Is the check record something a team manager or an auditor would use? Show it to both.',
];

const protoCaptions: Record<string, string> = {
  s01: 'The draft. Three statements to check before copying. Click Start checking.',
  s02: 'Differs from the recording. The note and the transcript, side by side. Choose what to do.',
  s03: 'Not found in the recording. Remove it, or keep it and say where it comes from.',
  s04: 'Hard to hear. Keep it, change it or remove it.',
  s05: 'Checked. The note shows what changed, and the record says who checked and when.',
  s06: 'Any other statement opens the moment it came from.',
  s07: 'Copied. The check record can be copied as one line.',
  s08: 'A note with nothing flagged. It still needs reading through.',
  s09: 'A recording too poor to draft from, with three ways on.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'Differs from the recording', icon: <ArrowRightLeft size={14} /> },
  { screen: 's03', label: 'Not found', icon: <SearchX size={14} /> },
  { screen: 's04', label: 'Hard to hear', icon: <AudioLines size={14} /> },
  { screen: 's05', label: 'Checked', icon: <CircleCheck size={14} /> },
  { screen: 's06', label: 'Where a statement came from', icon: <Clock size={14} /> },
  { screen: 's07', label: 'Copied', icon: <Copy size={14} /> },
  { screen: 's08', label: 'Nothing flagged', icon: <SquareCheck size={14} /> },
  { screen: 's09', label: 'Too poor to draft', icon: <MicOff size={14} /> },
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

export default function CaseStudyBeamCheckBeforeYouCopy() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a review of AI-drafted visit notes for time-pressed social workers" description="Unsolicited concept, not affiliated with Beam. Beam Notes marks the few statements most worth checking, each beside the moment in the recording it came from." path="/for/beam" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing a review of AI-drafted visit notes for time-pressed social workers</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Beam Notes marks the few statements most worth checking, each beside the moment in the recording it came from.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Beam. Made for: Senior Product Designer. November 2026.</p>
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
                  <BrowserShot src={src('s01')} alt={alts.s01} width={size.s01[0]} height={size.s01[1]} loading="eager" />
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
                Council social workers visit people and write up each visit as a note. <ExtLink href="https://beam.org/product/notes">Beam Notes</ExtLink> records the visit and uses AI to draft the note from a template. The worker reviews the note and copies it into the council's own system. <ExtLink href="https://beam.org/blog/notes-public-trust-in-ai">Beam's post on public trust</ExtLink> says every summary has to be reviewed, edited and approved by a social worker before it is saved. <ExtLink href="https://playbook.somerset.gov.uk/somerset-work-your-way/focus-planning-spelling-tools/guide-to-beam-notes/">Somerset Council's guide</ExtLink> tells workers to check key details using the built-in citations and the transcript, which is the recording written out as text. So the note already links back to what was said.
              </p>
              <p>
                No screen of Beam Notes is public. I worked from these descriptions and from the look of Beam's site.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                The worker is responsible for what the note says, and they check it in whatever time they have. The Ada Lovelace Institute interviewed 39 social workers in 17 authorities. Its report, from February 2026, says workers carry full responsibility for what these tools write. It also says the time they spend checking varies a great deal (<ExtLink href="https://localgovernmentlawyer.co.uk/adult-social-care/391-adult-care-news/99712-ai-transcription-tools-in-social-work-introducing-new-risks-to-people-and-society-such-as-bias-and-hallucinations-report-warns">summary</ExtLink>). In <ExtLink href="https://www.nesta.org.uk/report/ai-sral-magicnotes/">Nesta's deliberation</ExtLink> with 137 members of the public, inaccuracy was the top concern. People also worried about accents and poor audio, and feared that busy workers would check less carefully over time.
              </p>
              <p>
                Citations make every statement checkable. They do not say which statements to check first. A note that reads well gives no sign of where it might be wrong.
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
                  Before a worker copies a note, Beam Notes shows the few statements most worth checking. Each one sits beside the moment in the recording it came from. Beam Notes marks any statement it could not find in the recording. It also keeps a record of what the worker checked and changed.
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
              The example follows Hannah, who works in adult social care at a made-up council. She has recorded a 34-minute review visit with Mrs Pearce, who lives alone.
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
              src="/prototypes/beam-check-before-you-copy/index.html"
              title="Interactive prototype: check before you copy"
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
                    This is a working prototype of the note. Check the three flagged statements, see the record of what you did, and copy the note.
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
                I'm Bukunmi Isijola, a product designer who also builds. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 "no contact form" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users and wrote the design system used across the whole product.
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
              Every screen is my design. No screen of Beam Notes is public, so the layout, the note page and the flags are new, and Beam's real citations will look different. The colours and the feel of the type follow Beam's site. Hanken Grotesk and JetBrains Mono stand in for its typefaces. How the product would decide that a statement differs, is missing or is hard to hear is assumed, and so is the search for related words on the medication screen. Beam's help centre mentions a feature called Source Check that I could not open. The council, the worker, the people visited and everything they say are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
