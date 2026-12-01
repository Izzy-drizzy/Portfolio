import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Ban, CircleCheck, Hourglass, Package, Pause, Play } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import BrowserShot from '../components/concept/BrowserShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import StepRail from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/gearset-abandon-feature/screens';
const W = 2880;
const H = 1800;
const STEP = 0.07;

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: 'The pipeline overview: three environment cards in a row, INT, UAT and Prod, joined by small pull request counts',
  r02: 'The Open features list with a side panel for one feature, showing a Ready to promote bar, its checks and its linked ticket',
  s01: 'The Open features list with a feature selected and its menu open, showing Add to release and a new Abandon feature item',
  s02: 'The Abandon feature screen at step 1: which environments hold the feature, a warning that closing the pull request would leave the changes behind, and what happens next',
  s03: 'The Abandon feature screen at step 2: a table of 13 components the removal handles and one record type left for a person, with three ways to handle it',
  s04: 'The Abandon feature screen at step 3: a comment ready to post on the pull request and the ticket, an editable text box, and a Create removal button',
  s05: 'The Open features list with a strip above it showing the feature removed in INT, still in UAT and not reached in Prod, and a Promote changes button in the side panel',
  s06: 'The finished screen: where the feature is now in each environment, and a list of four jobs left for a person, each with a tick box',
  s07: 'The pipeline overview with a banner saying one removal is part-way. A marker on the INT card says the feature is removed, and a marker on the UAT card says UAT still holds it',
  s08: 'The Abandon feature screen for a feature that was never promoted, saying that closing the pull request is enough, with a Close the PR button',
  s09: 'The Abandon feature screen for a feature inside a release, saying it has to come out of the release first, with a button to open the release',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  return <PhoneShot src={src(id)} alt={alts[id]} width={W} height={H} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'Start from the feature.', body: 'In the "Open features" list, each feature has a menu. The menu has a new item, "Abandon feature".', ids: ['s01'] },
  { title: 'See where it is.', body: 'The first screen lists INT, UAT and Prod and says whether the feature is in each one. Here it is in INT and UAT. The screen also warns that closing the pull request would leave the changes in INT and UAT.', ids: ['s02'] },
  { title: 'Review what will be removed.', body: 'The next screen lists the feature\'s 14 components. The removal handles 13 of them. The last one is a record type, and Salesforce does not delete record types through a deployment. So the screen lists it as a job for a person and names the orgs it has to be removed from.', ids: ['s03'] },
  { title: 'Tell the team and start.', body: 'Before the removal starts, Gearset offers to post a comment on the pull request and on the linked ticket. The comment asks people not to promote the feature while it is being removed. The text can be edited first.', ids: ['s04'] },
  { title: 'Follow it through.', body: 'The removal is a pull request with the usual checks. The user promotes it into each environment in turn. A strip above the list says where the feature has been removed and where it still is.', ids: ['s05'] },
  { title: 'Finish, with what is left.', body: 'Once the removal has reached INT and UAT, Gearset deletes the original pull request and its branch. Four jobs remain for a person, and the screen lists them with tick boxes.', ids: ['s06'] },
  { title: 'A removal left part-way.', body: 'If a removal stops part-way, the pipeline overview shows it. A banner sits at the top, and the environment cards carry markers. The whole team can see that a feature is out of INT and still in UAT.', ids: ['s07'] },
  { title: 'Two other routes.', body: 'Some features need no removal pull request. A feature that was never promoted only needs its pull request closed. A feature inside a release has to come out of the release first.', ids: ['s08', 's09'] },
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

const decisions = [
  'The removal goes through the checks Gearset already has. It is a pull request that is validated and promoted like any other. It never touches Prod, because the feature never got there.',
  'Gearset picks the way to undo the changes. Today the help article leaves the user to choose between "Roll back", "Compare and commit" and deleting in the sandbox. The right one depends on facts Gearset already holds, such as how many commits the feature has and where they were made.',
  'Some jobs Gearset cannot do itself. Each one appears as a named job for a person. The finished screen lists the record type in each org, the sandbox and the ticket, so nobody has to remember them.',
];

const tests: ReactNode[] = [
  'Does the strip above the list stop removals being left half done? Watch release managers run a removal that takes two days, and see whether they come back to it without a reminder.',
  <>Should the first screen offer a fix before a removal? Gearset's <ExtLink href="https://docs.gearset.com/en/articles/6752096-rollback-with-gearset-pipelines">rollback guidance</ExtLink> recommends fixing a feature in progress over removing it. Test whether people who open "Abandon feature" wanted that route.</>,
  'Can Gearset undo the changes by itself often enough? In this concept it can undo a feature\'s commits only when they were made in Gearset. Look at real pipelines for features with commits made outside Gearset, then design what the screen does when it has to hand one back to a person.',
];

const protoCaptions: Record<string, string> = {
  s01: "Start from the feature. Open features, with a new item in the feature's menu.",
  s02: 'See where it is. Each environment says whether it holds the feature.',
  s03: 'Review what will be removed. One component is left for a person.',
  s04: 'Tell the team and start. The comment goes on the pull request and the ticket.',
  s05: 'Follow it through. The removal is in INT. Press Promote changes to send it into UAT.',
  s06: 'Finished. Four jobs are left for a person, and you can tick them off.',
  s07: 'A removal left part-way. The pipeline shows it to the whole team.',
  s08: 'Never promoted. Closing the pull request is enough.',
  s09: 'In a release. It has to come out of the release first.',
  r01: 'The pipeline overview, as it is today.',
  end: 'End of the concept.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's05', label: 'Part-way', icon: <Hourglass size={14} /> },
  { screen: 's06', label: 'Finished', icon: <CircleCheck size={14} /> },
  { screen: 's07', label: 'Left part-way', icon: <Pause size={14} /> },
  { screen: 's08', label: 'Never promoted', icon: <Ban size={14} /> },
  { screen: 's09', label: 'In a release', icon: <Package size={14} /> },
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

export default function CaseStudyGearsetAbandonFeature() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing feature removal in Gearset Pipelines for teams abandoning a promoted change" description="Unsolicited concept, not affiliated with Gearset. An Abandon feature action works out where a feature has reached and prepares its removal as an ordinary pull request, a proposed code change." path="/for/gearset" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing feature removal in Gearset Pipelines for teams abandoning a promoted change</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                An Abandon feature action works out where a feature has reached and prepares its removal as an ordinary pull request, a proposed code change.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Gearset. Made for: Product Designer, Gearset. November 2026.</p>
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
                  <BrowserShot src={src('s05')} alt={alts.s05} width={W} height={H} loading="eager" />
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
                Gearset Pipelines moves a Salesforce team's changes through a row of environments, here INT, then UAT, then Prod. A feature is one piece of work, and it travels as a pull request. Gearset checks each pull request ("validates" it) and moves it into the next environment ("promotes" it) (<ExtLink href="https://docs.gearset.com/en/articles/6619159-promoting-a-change-through-your-pipeline">Promoting a change through your pipeline</ExtLink>).
              </p>
              <p>
                Sometimes a feature that has already been promoted is no longer needed. To take it back out, the team follows a help article, <ExtLink href="https://docs.gearset.com/en/articles/18436334-abandoning-a-feature-in-gearset-pipelines-expanded-branching-model">Abandoning a feature in Gearset Pipelines (expanded branching model)</ExtLink>. It lists 12 numbered actions. The user finds where the feature is and chooses a way to undo its changes. They raise a fix pull request and promote it through each environment. Then they delete the original pull request and its branch.
              </p>
            </Reveal>
          </div>
          <figure className="m-0 mt-12">
            <RevealGroup className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Screen id="r01" delay={0} />
              <Screen id="r02" delay={STEP} />
            </RevealGroup>
          </figure>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                The steps live in a help article, so the person doing them has to keep track of where they are. The article gives two warnings. Closing the pull request alone leaves the promoted changes behind in the environments. A removal stopped part-way leaves the feature in some environments and out of others, and the original pull request stays blocked. In the article's own words, abandoning a feature "takes time and carries some risk".
              </p>
              <p>
                Gearset's public roadmap lists "Removing features from a release" under Q4 2026 with the status Researching (<ExtLink href="https://gearset.com/roadmap">roadmap</ExtLink>), so the team may already have this in hand. I found no user complaint. Everything here is read from Gearset's own documentation.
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
                  Each feature in the pipeline gets an "Abandon feature" action. Gearset works out which environments the feature has reached and prepares its removal as an ordinary pull request. Until the feature is gone, the pipeline shows the team which environments still hold it.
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
              The example follows one feature, "Loyalty tier on Account", that the team no longer needs. It has been promoted into INT and UAT and has not reached Prod. It has 14 components: the fields, classes, pages and other parts it added or changed.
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
                  <Fragment key={i}><Reveal as="li" delay={i * STEP} className="flex gap-3 text-sm text-[var(--text-400)] leading-relaxed">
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
              src="/prototypes/gearset-abandon-feature/index.html"
              title="Interactive prototype: abandoning a feature"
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
                    This is a working prototype of the abandon flow. Start from the feature's menu and follow one removal through. The other routes are one click away.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Moolapay I cut the send flow from 7 steps to 3 by replacing blockchain terminology and interaction patterns with ones people already knew. At Hobpay I owned design for a consumer fintech platform serving 10,000+ users, led its web-first build and wrote the front-end code.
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
              The pipeline overview and the open features list are rebuilt from small screenshots in Gearset's help articles (r01, r02). I have not seen the logged-in app. The top bar, the left menu, the feature cards and the side panel follow those images. Colours, sizes, icons, the font (Inter), the menu on a feature and the "Ready to promote" banner are guesses or come from older images. Everything on the abandon screens is my design, and Gearset may already be building its own version. The concept covers the expanded branching model only, and it does not yet handle commits made outside Gearset. All names, orgs, branches, ticket keys, dates and numbers are made up.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
