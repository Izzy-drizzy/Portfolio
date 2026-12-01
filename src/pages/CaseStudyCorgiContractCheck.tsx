import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Eye, FileCheck, FileX, ListChecks, Play, SlidersHorizontal, UserRound } from 'lucide-react';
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
const IMG = '/images/corgi-contract-check/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 1800],
  r02: [2880, 1800],
  s01: [2880, 1800],
  s02: [2880, 2020],
  s03: [2880, 2240],
  s04: [2880, 1800],
  s05: [2880, 2800],
  s06: [2880, 2880],
  s07: [2880, 1800],
  s08: [2880, 1800],
  s09: [2880, 1800],
};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: 'The Get a Startup Insurance Quote page: a blue panel with a large heading on the left and a Get Started form on the right, with name, company, phone and email fields and a Continue button',
  r02: 'The sign-in page: a Welcome back card with one email field and a Get code button, and a Sign up link underneath',
  s01: 'The home screen for Fieldnote Software: cards for three policies, general liability, cyber and tech E&O, with their limits and monthly prices, and a Certificates box with a Check a contract button and no certificates yet',
  s02: 'The Check a contract screen: the company name and address of the client, the insurance clause pasted into a box, a short list of what happens next, and a Check requirements button',
  s03: 'The checklist for Harbor Ridge Health: seven requirements, each beside the contract sentence it came from and the policy value. Five are met, the cyber liability limit is not met and primary and non-contributory needs a person. Each row has a This is wrong link',
  s04: 'A side panel over the checklist for the cyber liability limit: the contract needs $2,000,000 and the policy has $1,000,000, the change adds $142 a month from Nov 27, 2026, and there are Raise the limit and Leave it and tell my client buttons',
  s05: 'The checklist after the limit is raised: six met and one with a person. Rosa Delgado in the operations team is checking row 6, and a Download partial certificate button covers the six settled rows',
  s06: 'The Certificate ready screen: all seven requirements met, a certificate summary, Download certificate and Copy link for your client buttons, and a record of who confirmed each row',
  s07: 'The reviewer screen used by operations: a queue of contract checks on the left, the same seven rows on top, the contract clause with one sentence highlighted beside the policy wording, and buttons to choose Wording matches, Needs an endorsement or Ask the customer',
  s08: 'A screen saying We could not read this document: a scanned PDF where three pages look like a photo of paper, a box to paste the text, and a list of requirements to pick instead',
  s09: 'The home screen after the check: the cyber limit now shows $2,000,000 at $327 a month, and the Certificates box lists a Harbor Ridge Health certificate with 7 of 7 requirements met and a Download button',
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} />;
}

const railSteps = [
  { title: 'Add the clause.', body: 'Dana pastes section 14 into the "Check a contract" screen. She also names who needs the certificate: Harbor Ridge Health, with its address.', ids: ['s02'] },
  { title: 'The checklist.', body: 'Corgi lists seven requirements. Each row shows the sentence in the contract it was read from, and what Dana\'s policy has. Five are met. The cyber liability limit is not met, and one row needs a person to read it. If Corgi has misread a sentence, Dana can say so with the "This is wrong" link on every row.', ids: ['s03'] },
  { title: 'Fix what can be fixed.', body: 'Dana opens the cyber liability row. The contract needs $2,000,000 for each claim and her policy has $1,000,000. Raising the limit adds $142 a month from Nov 27. The screen shows that price before she agrees.', ids: ['s04'] },
  { title: 'With a person.', body: 'One requirement is that her policy is "primary and non-contributory". This means it pays first and does not ask the hospital group\'s insurance to share a loss. Whether the policy wording meets this needs a person to judge, and the screen names that person: Rosa Delgado in the operations team. Meanwhile Dana can download a certificate for the six settled rows. It says that it leaves requirement 6 out.', ids: ['s05'] },
  { title: "The reviewer's screen.", body: 'This is the screen Rosa uses in operations. She sees the same seven rows. The contract sentence is highlighted, with the policy wording beside it. She can choose "Wording matches", "Needs an endorsement" or "Ask the customer".', ids: ['s07'] },
  { title: 'Certificate ready.', body: 'Once Rosa confirms the wording, all seven requirements are met. Dana can download the certificate or copy a link for her client. The screen also keeps a record of who confirmed each row.', ids: ['s06'] },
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
  'Every requirement shows the sentence it came from. That way the customer or the reviewer can catch a misread before a certificate goes out.',
  "A row is marked \"Met\" only when the policy shows it. Anything unsure goes to a person, and the customer sees that person's name. The screen gives no turnaround time, because Corgi's real times are not public.",
  'The customer and the reviewer work from one checklist, so nobody has to retype requirements into an email.',
];

const tests = [
  'How often does the system read a clause correctly? Take insurance clauses from contracts that customers agree to share. Mark the requirements by hand, and compare them with what the system reads.',
  'Do customers correct a wrong row? Give policyholders a checklist with one planted misread and see whether they use "This is wrong".',
  "Does the reviewer's screen save time? Have operations staff settle the same wording question twice, once from an email thread and once from this screen, and time both.",
];

const protoCaptions: Record<string, string> = {
  s01: 'Home. Three policies and no certificates yet. Click Check a contract.',
  s02: 'Add the clause. The sample clause is already pasted. Click Check requirements.',
  s03: 'The checklist. Five met, one not met, one needs a person. Click Fix this on the cyber row.',
  s04: 'Fix what can be fixed. The price change shows before anything is agreed.',
  s05: 'With a person. Rosa has the wording row. The strip at the bottom stands in for her.',
  s07: "The reviewer's screen. The same seven rows, with the contract sentence highlighted.",
  s06: 'Certificate ready. All seven are met, with a record of who confirmed each row.',
  s08: 'The clause could not be read. Paste the text or pick the requirements from a list.',
  s09: 'Home after the check. The cyber limit is raised and the certificate is listed.',
};

const protoJumps = [
  { screen: 's01', label: 'Start', icon: <Play size={14} /> },
  { screen: 's03', label: 'Checklist', icon: <ListChecks size={14} /> },
  { screen: 's04', label: 'Fix the limit', icon: <SlidersHorizontal size={14} /> },
  { screen: 's05', label: 'With a person', icon: <UserRound size={14} /> },
  { screen: 's07', label: "Reviewer's screen", icon: <Eye size={14} /> },
  { screen: 's06', label: 'Certificate', icon: <FileCheck size={14} /> },
  { screen: 's08', label: 'Could not be read', icon: <FileX size={14} /> },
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

export default function CaseStudyCorgiContractCheck() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing Corgi's policy check for startups matching their cover to a client's contract" description="Unsolicited concept, not affiliated with Corgi. Corgi lists each requirement in a pasted insurance clause beside its source sentence, and says whether the policy meets it." path="/for/corgi" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing Corgi's policy check for startups matching their cover to a client's contract</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                Corgi lists each requirement in a pasted insurance clause beside its source sentence, and says whether the policy meets it.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Corgi. Made for: Design Engineer. November 2026.</p>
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
                  <BrowserShot src={src('s03')} alt={alts.s03} width={size.s03[0]} height={size.s03[1]} loading="eager" />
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
                Corgi sells insurance to startups. Its site talks directly about the insurance a client's contract can ask for. The startup insurance page mentions "enterprise vendor contracts" and "exact contract requirements" (<ExtLink href="https://www.corgi.insure/startup-insurance">Startup insurance</ExtLink>).
              </p>
              <p>
                Corgi's own guide to meeting a vendor contract gives the first step to the founder: "review your enterprise contract clauses to identify the specific required limits". A limit is the most a policy will pay. The founder then sets the limits to match, binds the cover (puts it in force) and downloads the certificate. The certificate is the document that shows the client what the policy covers (<ExtLink href="https://www.corgi.insure/blog/how-startups-can-instantly-meet-soc-2-and-enterprise-vendor-contract-requirements">Corgi blog</ExtLink>, 26 June 2026).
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
                Quoting, binding and the certificate are fast. The step before them is left to the founder. They have to read the insurance clause in the client's contract and work out whether their policy meets it. If they miss an endorsement (an addition to the policy wording) or keep a limit that is too low, the contract can be held up. I could not find a public page that shows Corgi doing this comparison with the customer.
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
                  A customer pastes the insurance clause from a client's contract. Corgi lists each requirement beside the sentence it came from and says whether the policy meets it. The customer can fix some gaps on the spot. The rest go to a named person in Corgi's operations team, who sees the same checklist.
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
              The example follows Dana, head of operations at Fieldnote Software, a made-up company with three Corgi policies. Harbor Ridge Health, a made-up hospital group, has sent Fieldnote a vendor agreement. Section 14 of it lists the insurance Fieldnote must hold.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                Sometimes Corgi cannot read the document, for example a scanned PDF. The screen then says so and offers two other ways: paste the text, or pick the requirements from a list.
              </p>
            )}
          >
            <Screen id="s08" />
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
              src="/prototypes/corgi-contract-check/index.html"
              title="Interactive prototype: checking a policy against a contract"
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
                    This is a working prototype of the contract check. Start from Check a contract and follow one clause through, or jump to any step.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned design for a consumer fintech platform serving 10,000+ users and wrote front-end code for the web app. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 "no contact form" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. The checklist here follows the same rule.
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
              The first two screens are rebuilt from Corgi's public Get Started and sign-in pages. Everything after sign-in is my design, because the dashboard and the internal tools are behind a login and nothing of them is public. Corgi may already do part of this. Guesses and stand-ins: the app's tabs, the state labels, the whole reviewer screen, and Geist standing in for Corgi's heading typeface. The contract clause and the policy wording are written by me and copy no insurer's form. All names, companies, policy numbers, prices and times are made up, including the $142 a month.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
