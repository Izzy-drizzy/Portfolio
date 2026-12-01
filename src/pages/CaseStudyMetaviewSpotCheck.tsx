import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Ban, Check, CircleHelp, ClipboardCheck, Columns2, Dices, EyeOff, ListChecks, X } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import BrowserShot from '../components/concept/BrowserShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import Pill from '../components/concept/Pill';
import StepRail from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/metaview-spot-check/screens';
const W = 2880;
const H = 1800;
const STEP = 0.07;

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: 'Application Review for Account Executive, Mid-Market: a table of 412 applicants in review, each with a fit rating, name, job title, company, education and location',
  r02: 'An applicant panel over the table, with the Application Review tab open and the reasons for each criterion, and Reject and Progress candidate buttons at the bottom',
  s01: 'The In review table filtered to Poor fit, with a banner above it that offers to check a sample of 10 of the 188 applicants before rejecting',
  s02: 'The spot check panel at 3 of 10: an applicant\'s career and education, a Reasons hidden label, a greyed out Application Review tab, and Not sure, Reject and Progress buttons',
  s03: 'The spot check after answering: the recruiter\'s answer next to Metaview\'s Poor fit reason, a note on what Metaview missed, and a Next applicant button',
  s04: 'The result of the spot check: 8 of 10 matched, two disagreements with their notes, the names of the 8 rejected, a warning that ten is a small sample, and three buttons',
  s05: 'The Ideal Candidate Profile modal with a suggested change from the spot check: one must-have struck out in red and its replacement in green, with Remove suggestions, Edit and Confirm buttons',
  s06: 'The table after the role is re-evaluated: a banner saying 17 applicants moved out of Poor fit and a message saying where they moved to',
  s07: 'A Solutions Engineer role filtered to Poor fit with six applicants, and a banner saying that is too few to sample and asking the recruiter to open each one',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  return <PhoneShot src={src(id)} alt={alts[id]} width={W} height={H} delay={delay} loading={loading} />;
}

const railSteps = [
  { key: 'Offer a sample.', title: 'Offer a sample.', body: 'The recruiter filters the role to Poor fit. A banner above the table offers "Check a sample" before they reject anyone.', ids: ['s01'] },
  { key: 'Judge without the reasons.', title: 'Judge without the reasons.', body: 'Metaview picks ten of the 188 at random and shows them one at a time. For each one, the recruiter sees the applicant\'s career and education and answers "Progress", "Reject" or "Not sure". Metaview\'s reasons stay hidden until they answer, and the Application Review tab is greyed out.', ids: ['s02'] },
  { key: 'Compare.', title: 'Compare.', body: 'After each answer, Metaview\'s reasons appear next to the recruiter\'s answer. If the recruiter disagrees, they can add a note on what Metaview missed. The note goes to the profile as a suggestion.', ids: ['s03'] },
  { key: 'See the result.', title: 'See the result.', body: 'After the tenth applicant, the result shows how often the recruiter agreed with Metaview. Here it is 8 of 10. It lists the two disagreements with their notes, and warns in plain words that ten is a small sample.', ids: ['s04'] },
  { key: 'Confirm the changes.', title: 'Confirm the changes.', body: 'The notes arrive as suggestions in the Ideal Candidate Profile window Metaview already has. Nothing changes until the recruiter confirms. Metaview then rates the role\'s applicants again ("re-evaluates" the role), and the screen says what moved. Here 17 applicants moved out of Poor fit.', ids: ['s05', 's06'] },
  { key: 'Too few to sample.', title: 'Too few to sample.', body: 'If fewer than ten applicants are Poor fit, the screen says that is too few to sample. It asks the recruiter to open each one.', ids: ['s07'] },
].map((s) => ({
  key: s.key,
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
  'Only the reasons are hidden. The rating stays on screen, because every applicant in the sample is Poor fit and the recruiter already knows that. The reasons are what could sway their judgement.',
  'The spot check reuses the profile suggestions Metaview already has. The recruiter confirms a change in a place they already know.',
  'The result makes no claim about the whole group. It says "8 of 10" and warns that ten is small. The recruiter can still reject everyone, and the screen does not block it.',
];

const tests = [
  'Do recruiters judge differently when the reasons are hidden? Show half of them the reasons first, then compare how often each half disagrees with Metaview.',
  'Does a result from ten applicants make people look again? Watch recruiters work through a real role, and note whether they open more applicants or check another sample.',
  'Do the notes turn into confirmed suggestions, or get ignored? Run five recruiters through the flow and record which suggestions they confirm, edit or remove.',
];

const protoCaptions: Record<string, string> = {
  s01: 'Offer a sample. The role is filtered to Poor fit and a banner offers a check.',
  s02: 'Judge without the reasons. The prototype starts at the third applicant of ten. Answer Progress, Reject or Not sure.',
  s03: "Compare. Metaview's reasons appear after your answer.",
  s04: 'See the result. The other nine answers are filled in for this prototype.',
  s05: 'Confirm the changes. The notes arrive in the Ideal Candidate Profile as suggestions.',
  s06: 'The role is re-evaluated and the screen says what moved. End of the concept.',
  s07: 'Too few to sample. The screen asks the recruiter to open each one.',
};

const protoJumps = [
  { screen: 's01', label: 'Offer a sample', icon: <Dices size={14} /> },
  { screen: 's02', label: 'Judge without the reasons', icon: <EyeOff size={14} /> },
  { screen: 's03', label: 'Compare', icon: <Columns2 size={14} /> },
  { screen: 's04', label: 'See the result', icon: <ListChecks size={14} /> },
  { screen: 's05', label: 'Confirm the changes', icon: <ClipboardCheck size={14} /> },
  { screen: 's07', label: 'Too few to sample', icon: <Ban size={14} /> },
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

export default function CaseStudyMetaviewSpotCheck() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a spot check for recruiters before they reject AI-rated applicants" description="Unsolicited concept, not affiliated with Metaview. Before rejecting Poor fit applicants, a recruiter judges a random sample with Metaview's reasons hidden, and disagreements become suggested profile changes." path="/for/metaview" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing a spot check for recruiters before they reject AI-rated applicants</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Before rejecting Poor fit applicants, a recruiter judges a random sample with Metaview's reasons hidden, and disagreements become suggested profile changes.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Metaview. Made for: Member of Product Staff, Product Designer. November 2026.</p>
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
                  <BrowserShot src={src('s02')} alt={alts.s02} width={W} height={H} loading="eager" />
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
                Metaview's Application Review is for recruiters sorting the people who apply for a role. It rates each applicant against the role's Ideal Candidate Profile (ICP): a summary of the role with its must-haves, nice-to-haves and red flags. Each applicant is rated Great, Good, Okay or "Poor fit", and hovering over a rating shows the reason for it.
              </p>
              <p>
                The recruiter then rejects each applicant or moves them on, which the product calls "progress". When they do, they can leave one line of feedback. That feedback becomes suggested changes to the ICP, and the recruiter confirms them (<ExtLink href="https://www.youtube.com/watch?v=kYlhnG-l7zg">Metaview's tutorial</ExtLink>). The product page says "AI informs. You decide" and that nothing is auto-rejected (<ExtLink href="https://www.metaview.ai/application-review">Application Review</ExtLink>).
              </p>
            </Reveal>
          </div>
          <figure className="m-0 mt-12">
            <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Screen id="r01" delay={0} />
              <Screen id="r02" delay={STEP} />
            </RevealGroup>
            <figcaption className="mt-3 text-xs text-[var(--text-500)]">Application Review today, rebuilt from Metaview's public tutorial</figcaption>
          </figure>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                Feedback comes from the applicants a recruiter chooses to open, and those are usually the top-ranked ones. I could not find a way to test the Poor fit group itself. When 188 applicants are rated Poor fit, a recruiter may reject them without opening them. If one criterion in the profile is wrong, nobody would see it. This is my own inference from the public pages. I found no user complaint.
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
                  Before rejecting the Poor fit applicants still in review, the recruiter checks a random sample of ten. They judge each one before Metaview's reasons are shown. Their notes feed the profile suggestions Metaview already has.
                </p>
              </Reveal>
              <RevealGroup className="mt-8 flex flex-wrap gap-3">
                <Reveal delay={0}><Pill icon={<Check size={14} />}>Progress</Pill></Reveal>
                <Reveal delay={STEP}><Pill icon={<X size={14} />}>Reject</Pill></Reveal>
                <Reveal delay={STEP * 2}><Pill icon={<CircleHelp size={14} />}>Not sure</Pill></Reveal>
              </RevealGroup>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className={sectionClass}>
          <Reveal><h2 className="text-2xl font-medium mb-4">How it works</h2></Reveal>
          <Reveal delay={0.08}>
            <p className="mb-12 max-w-2xl text-sm text-[var(--text-400)] leading-relaxed">
              The example follows one role, Account Executive, Mid-Market. It has 412 applicants in review, and Metaview rates 188 of them Poor fit.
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
              src="/prototypes/metaview-spot-check/index.html"
              title="Interactive prototype: spot check"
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
                    This is a working prototype of the spot check. You judge one applicant before Metaview's reasons appear, and the other nine answers are filled in so you can see the result and the ICP suggestions.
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
                I'm Bukunmi Isijola, a product designer who also builds. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 "no contact form" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. On the Amdari Industry Programme I designed and built a working prototype of a two-sided enterprise recruitment platform, with a flow for AI-assisted CV screening.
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
              The screens are rebuilt from Metaview's public tutorial video and marketing images. I have not seen the logged-in app. The table, panel and Ideal Candidate Profile window follow those sources. Colours, the type scale, the font (Inter), icons, the panel footer buttons, the reject-with-feedback dialog and the look of an applied filter chip are guesses. Everything on the spot check itself is my design. "Reject all 188 anyway" is an assumed bulk action, because I could not see one in the product. All names, employers, schools and numbers are made up. The interface text is US English, as the product's is.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
