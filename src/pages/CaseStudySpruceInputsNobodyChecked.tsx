import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Building2, CircleCheck, LayoutList, Play, RefreshCw, Send, Smartphone, Thermometer } from 'lucide-react';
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
const IMG = '/images/spruce-inputs-nobody-checked/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 1800],
  r02: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 1800],
  p01: [1080, 2400],
  p02: [1080, 2400],
  s03: [2880, 1800],
  s04: [2880, 1800],
  s05: [2880, 1800],
  s06: [2880, 1800],
};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "A job board rebuilt from Spruce's marketing mock-ups: tabs for each stage and jobs in columns for Estimate, Survey, Design, Proposal and Paperwork, with 14 Alder Road in Design",
  r02: "Three survey cards rebuilt from Spruce's survey page: heat loss by element, a sound assessment with its figures, and a floor plan with the people on site",
  s01: 'The heat loss screen for 14 Alder Road: a total of 7.4 kW as entered, marked Not final, and could be 7.2 to 10.5 kW, three inputs to check with what each is worth, the heat pump card with a note on the unconfirmed wall type, and a plan with the walls in question marked',
  s02: 'The wall construction input opened: where it came from, a 2019 EPC saying cavity, filled, what it is worth if the wall is solid brick, and buttons to add it to site checks or confirm it from the office with a reason',
  p01: "The surveyor's phone: a list of three site checks, largest first, with the wall check at the top",
  p02: "The wall check on the surveyor's phone: a thickness of 230 mm at the reveal, a photo of the brickwork, a choice of wall type with solid brick chosen, a line showing the total going from 7.4 kW to 10.2 kW, and a Confirm wall construction button",
  s03: 'Back in the office: a total of 10.2 kW with no range, each confirmation showing who made it, when and the photo, and the 8 kW unit marked 2.2 kW short with the 12 kW unit offered from inventory',
  s04: 'The heat loss screen with the 12 kW unit selected and the emitters reviewed, and the job ready to move to Proposal',
  s05: 'The screen shown when the designer sends the proposal with inputs unconfirmed: the inputs listed, a field for a note for the job record, and an offer to send the site checks first',
  s06: 'The heat loss screen when every input was confirmed and matched, with one line saying so',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'Heat loss as a range.', body: 'The heat loss as entered is 7.4 kW, and it is marked "Not final". The screen says it could be 7.2 to 10.5 kW. Below, three unconfirmed inputs are listed, each with how much it could change the total. The heat pump card warns that the 8 kW unit was sized on an unconfirmed wall type. The floor plan marks the walls in question.', ids: ['s01'] },
  { title: 'One input.', body: 'The designer opens "Wall construction". It says the wall is cavity, filled. That value came from an EPC lodged in 2019, and nobody has checked it on site. If the wall is solid brick, the total becomes 10.2 kW. The designer can add the input to the site checks. Or they can confirm it from the office and give a reason.', ids: ['s02'] },
  { title: 'On site.', body: "The surveyor's phone lists three checks, largest first, and they work offline. The wall check asks for the wall's thickness at a window reveal and a photo of the brickwork. The surveyor chooses solid brick, and the phone shows the new total before it is saved.", ids: ['p01', 'p02'] },
  { title: 'Back in the office.', body: 'The total is now 10.2 kW, with no range. Each confirmation shows who made it, when, and the photo. The 8 kW unit is now 2.2 kW short. The screen offers the 12 kW unit from the installer\'s own inventory.', ids: ['s03'] },
  { title: 'The unit changed.', body: 'The designer picks the 12 kW unit and reviews the emitters. The job is then ready to move to Proposal.', ids: ['s04'] },
  { title: 'Sending anyway.', body: 'The designer can also send the proposal before the inputs are confirmed. If they do, the screen lists the unconfirmed inputs and asks for a note for the job record. It also offers to send the site checks first.', ids: ['s05'] },
].map((s) => ({
  key: s.title,
  text: (
    <p className="text-sm text-[var(--text-400)] leading-relaxed">
      <strong className="font-semibold text-[var(--text)]">{s.title}</strong> {s.body}
    </p>
  ),
  media: s.ids.length === 2 && s.ids.every((id) => id.startsWith('p')) ? (
    <div className="grid max-w-sm grid-cols-2 gap-4">
      {s.ids.map((id, i) => (
        <Fragment key={id}><Screen id={id} delay={i * STEP} /></Fragment>
      ))}
    </div>
  ) : (
    <div className="space-y-6">
      {s.ids.map((id, i) => (
        <Fragment key={id}><Screen id={id} delay={i * STEP} /></Fragment>
      ))}
    </div>
  ),
}));

const decisions = [
  'The total stays a range for as long as an input is unconfirmed. The width of the range is the sum of how much the unconfirmed inputs could change it.',
  'Inputs are ranked by how much they could change the total, in kW. A surveyor with ten minutes left does the wall first.',
  'The designer can still send the proposal. The job record keeps what was unconfirmed and why it was sent anyway.',
];

const tests = [
  'Do designers act on the range or read past it? Watch whether they open the list before choosing a unit.',
  'Will a surveyor do three more checks at the end of a visit? Time them on real surveys.',
  "Can the effect of each unconfirmed input be worked out fast enough to rank the list as the survey changes? That is a question for Spruce's engineers.",
];

const protoCaptions: Record<string, string> = {
  s01: 'Heat loss as a range. Three inputs nobody has checked. Open wall construction.',
  s02: 'One input. Where it came from and how much it could change the total. Click Add to site checks.',
  p01: "On the surveyor's phone. Three checks, largest first.",
  p02: 'The wall check. A thickness and a photo. Confirm it.',
  s03: 'Back in the office. 10.2 kW with no range, and the 8 kW unit is short. Click Use this unit.',
  s04: 'The unit changed. The job is ready to move to Proposal.',
  s05: 'Sending with inputs unconfirmed. The screen lists them and asks for a note.',
  s06: 'Every input was confirmed. One line says so.',
  r01: "The job board from Spruce's marketing mock-ups, rebuilt. Open 14 Alder Road.",
  r02: "The survey cards from Spruce's survey page, rebuilt.",
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's02', label: 'One input', icon: <Thermometer size={14} /> },
  { screen: 'p01', label: 'On site', icon: <Smartphone size={14} /> },
  { screen: 's03', label: 'Back in the office', icon: <Building2 size={14} /> },
  { screen: 's04', label: 'The unit changed', icon: <RefreshCw size={14} /> },
  { screen: 's05', label: 'Sending anyway', icon: <Send size={14} /> },
  { screen: 's06', label: 'Nothing to check', icon: <CircleCheck size={14} /> },
  { screen: 'r01', label: 'The job board', icon: <LayoutList size={14} /> },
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

export default function CaseStudySpruceInputsNobodyChecked() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing Spruce's heat loss range for installers working from unchecked inputs" description="Unsolicited concept, not affiliated with Spruce. The heat loss total is shown as a range until unchecked inputs are confirmed, and each becomes a check on the surveyor's phone." path="/for/spruce" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing Spruce's heat loss range for installers working from unchecked inputs</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                The heat loss total is shown as a range until unchecked inputs are confirmed, and each becomes a check on the surveyor's phone.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Spruce. Made for: Senior Product Designer. November 2026.</p>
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
                Spruce is software for heat pump installers. A job moves through five stages: estimate, survey, design, proposal and paperwork. In the survey, a surveyor visits the house and measures it. In the design stage, a designer works out the heat loss: how much heat the house loses, in kW. The heat pump is sized to cover it. The <ExtLink href="https://www.spruce.eco/survey-design">survey page</ExtLink> says floor plans and property details can come from the address. It also says errors are flagged while the surveyor is still measuring.
              </p>
              <p>
                Spruce's own <ExtLink href="https://www.spruce.eco/insights/heat-pump-design-software-for-engineers-what-to-look-for">guide for engineers</ExtLink>, dated 21 July 2026, says most heat pump failures come from wrong inputs. It says the arithmetic is rarely the problem. A wall recorded as cavity when it is solid brick can move the total heat loss by 2 to 4 kW, and the report looks correct either way. The guide says good software should import values from the property's EPC, its energy certificate, and let the user override them, because EPC values are assumptions.
              </p>
            </Reveal>
          </div>
          <figure className="m-0 mt-12">
            <RevealGroup className="max-w-4xl space-y-6">
              <Screen id="r01" />
              <Screen id="r02" />
            </RevealGroup>
          </figure>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                An override helps once someone knows which value to doubt. Nothing I could find in public shows which inputs on a job are still assumptions, or how much each could move the total. I also found no way to send those inputs to the surveyor on site.
              </p>
              <p>
                The app is behind a login, and I saw it only through Spruce's marketing mock-ups. Spruce may already flag unconfirmed inputs in some form.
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
                  The heat loss screen lists the inputs nobody has checked on site, with the largest effect first. Until they are confirmed, the total is shown as a range. Each input becomes a check that the surveyor completes on their phone, with a measurement and a photo.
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
              The example follows one job, a house at 14 Alder Road. A designer in the office is working out its heat loss, and an 8 kW heat pump has been chosen for it. Three of the inputs are unconfirmed, which means nobody has checked them on site.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                When every input has been confirmed on site and matched what was entered, the screen says so in one line.
              </p>
            )}
          >
            <Screen id="s06" />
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
              src="/prototypes/spruce-inputs-nobody-checked/index.html"
              title="Interactive prototype: the inputs nobody checked"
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
                    This is a working prototype of the heat loss screen. Open the wall input, send it to site, confirm it on the surveyor's phone, and change the unit.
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
              The job board and the survey cards are rebuilt from Spruce's marketing mock-ups, and the frame of my screens follows its pipework mock-up. Everything else is my design, including both phone screens. I have not seen Spruce's iOS app. Every figure is an example and none was calculated from a real building. The 2.8 kW for the wall sits inside the 2 to 4 kW in Spruce's guide. The sound figures on the survey card are the ones in Spruce's own mock-up. The site photos are drawings. The typeface is Manrope, which the research found on Spruce's pages. The firm, the people, the house and the dates are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
