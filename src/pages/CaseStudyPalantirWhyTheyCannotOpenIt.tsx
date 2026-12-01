import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CircleCheck, CircleHelp, Key, Play, Search, ShieldX, TriangleAlert, Wrench } from 'lucide-react';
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
const IMG = '/images/palantir-why-they-cannot-open-it/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 2000],
  r02: [2880, 2100],
  s01: [2880, 1800],
  s02: [2880, 2120],
  s03: [2880, 2840],
  s04: [2880, 1800],
  s05: [2880, 3000],
  s06: [2880, 1800],
  s07: [2880, 2420],
  s07b: [2880, 3080],
};

// Screens that are narrower than a desktop page (a phone screen) are held to a phone width.
const narrow: Record<string, boolean> = {};

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "Developer Console's home page as it is today: a welcome, Get started cards and a list of applications with their creators and dates",
  r02: "A Sharing & tokens page as it is today: users and groups with their roles, and the organisations the application is shared with",
  s01: "Check a person's access on Sharing & tokens, with Mar typed and a list offering Dev Marlow and Marta Voss marked Organisation not visible to you",
  s02: "The result: a red callout saying Dev Marlow is stopped at step 3, above five checks in order, with steps 3 and 5 failing",
  s03: "The failed check at step 3: what the person sees, why the Redirect URLs list does not hold the new address, and a Go to Redirect URLs button",
  s04: "OAuth & restrictions with the new address under Redirect URLs, tagged Added, not yet saved, and a Check again button above it",
  s05: "All checks pass for Dev Marlow, with a card of what changed since 10:21 and a short message ready to copy",
  s06: "A Blocked sign-ins tab in Metrics showing 4 sign-ins in the last 7 days, all Dev Marlow's, counted by step",
  s07: "Marta Voss's result, with steps 1 and 5 marked Not checked and a callout naming the Apply organization permission",
  s07b: "The detail of step 3 for Marta Voss, failing in the same way as for Dev Marlow",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} className={narrow[id] ? 'max-w-[20rem]' : ''} />;
}

const railSteps = [
  { title: "Pick a person.", body: <>{"Sharing & tokens has a new item, \"Check a person's access\". Imogen types \"Mar\". The list offers Dev Marlow, and Marta Voss marked \"Organisation not visible to you\"."}</>, ids: ["s01"] },
  { title: "The result.", body: <>{"A red callout reads \"Dev Marlow is stopped at step 3\". The five checks follow in order: Organisation, Role on the application, Redirect URL, Requested scopes and Ontology data. Steps 3 and 5 fail, and step 5 reads \"3 of 4 object types pass\"."}</>, ids: ["s02"] },
  { title: "The failed check.", body: <>{"The site moved to a new address, and the Redirect URLs list still holds the old one and localhost. So Foundry stops the sign-in and the application does not load. A button reads \"Go to Redirect URLs\"."}</>, ids: ["s03"] },
  { title: "The fix.", body: <>{"On OAuth & restrictions, the new address sits under Redirect URLs, tagged \"Added, not yet saved\", with \"Check again\" above."}</>, ids: ["s04"] },
  { title: "All checks pass.", body: <>{"\"Dev Marlow can open this application.\" A card lists what changed since 10:21. Imogen added the redirect URL, and Tariq Osei added Brindle Field Services, Dev's company, to the project Plant inspections. A short message for Dev is ready to copy."}</>, ids: ["s05"] },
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
  { id: "s06", text: <>{"A new \"Blocked sign-ins\" tab in Metrics shows 4 in the last 7 days, all Dev Marlow's, 3 at step 3 and 1 at step 5."}</> },
  { id: "s07", text: <>{"When Imogen checks Marta Voss, steps 1 and 5 read \"Not checked\", because Imogen cannot see Marta's organisation. A callout names the Apply organization permission and says to ask someone who has it."}</> },
  { id: "s07b", text: <>{"Step 3 fails for Marta too, and its detail opens in the same way."}</> },
];

const decisions = [
  "Checks appear in the order the person meets them, and the first failure is named at the top.",
  "A failed check always shows what the person sees, why, and where to fix it.",
  "The page never shows the developer anything their own permissions would hide. A check that depends on hidden information says it could not run.",
];

const tests = [
  "Does the list find the cause faster than the documentation? Break one setting and time developers with and without it.",
  "How does this sit beside \"Troubleshoot access\"? Learn what that button does, then ask developers which they would open first.",
  "Does \"Not checked\" tell people what to do next? Show s07 to developers who share across organisations and see whether they know whom to ask.",
];

const protoCaptions: Record<string, string> = {
  s01: "Check a person's access. Choose Dev Marlow.",
  s02: "Stopped at step 3. Five checks in the order the person meets them. Click View details.",
  s03: "The failed check. What the person sees, why, and where to fix it. Click Go to Redirect URLs.",
  s04: "The fix. Save the new address, then click Check again.",
  s05: "All checks pass, with what changed since the last check and a message to copy.",
  s06: "Blocked sign-ins in Metrics, by step.",
  s07: "Two checks could not run, because the developer cannot see this person's organisation.",
  s07b: "Step 3 fails here too, and its detail opens in the same way.",
  r02: "Today's Sharing & tokens page from Palantir's documentation images, rebuilt.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "The result", icon: <Search size={14} /> },
  { screen: "s03", label: "The failed check", icon: <TriangleAlert size={14} /> },
  { screen: "s04", label: "The fix", icon: <Wrench size={14} /> },
  { screen: "s05", label: "All checks pass", icon: <CircleCheck size={14} /> },
  { screen: "s06", label: "Blocked sign-ins", icon: <ShieldX size={14} /> },
  { screen: "s07", label: "A check that cannot run", icon: <CircleHelp size={14} /> },
  { screen: "r02", label: "Sharing & tokens today", icon: <Key size={14} /> },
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

export default function CaseStudyPalantirWhyTheyCannotOpenIt() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing a step-by-step access check for developers debugging a blocked user" description="Unsolicited concept, not affiliated with Palantir. A developer picks a person and sees each check they must pass to open an application, with the failed one explained." path="/for/palantir" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">{"Designing a step-by-step access check for developers debugging a blocked user"}</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                {"A developer picks a person and sees each check they must pass to open an application, with the failed one explained."}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">{"Unsolicited concept, not affiliated with Palantir. Made for: Product Designer. November 2026."}</p>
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
                  <BrowserShot src={src('s02')} alt={alts.s02} width={size.s02[0]} height={size.s02[1]} loading="eager" />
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
                {"Foundry is Palantir's data platform, built around an Ontology of object types and actions. In "}<ExtLink href={"https://www.palantir.com/docs/foundry/developer-console/overview/"}>{"Developer Console"}</ExtLink>{", developers create custom applications that run on it. The Ontology SDK is code Developer Console generates so an application can read and write that data."}
              </p>
              <p>
                {"An owner shares an application on its Sharing & tokens page and gives people "}<ExtLink href={"https://www.palantir.com/docs/foundry/developer-console/permissions/"}>{"a role"}</ExtLink>{", Viewer, Editor or Owner. The person must also belong to an organisation listed under \"Share application with organizations\". When an application is "}<ExtLink href={"https://www.palantir.com/docs/foundry/developer-console/deploy-custom-application-on-foundry/"}>{"hosted on Foundry"}</ExtLink>{", its address must be added as a redirect URL, the address Foundry may send someone back to after sign-in. "}<ExtLink href={"https://www.palantir.com/docs/foundry/developer-console/application-restrictions/"}>{"OAuth & restrictions"}</ExtLink>{" sets the scopes, which limit what the application may do with a person's data."}
              </p>
              <p>
                {"I worked from Palantir's documentation and its images, and from Blueprint, its open source design system. I used no Foundry account."}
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
                {"When someone says an application does not open, the cause can sit in several different settings. The evidence is one "}<ExtLink href={"https://community.palantir.com/t/6138"}>{"March 2026 thread"}</ExtLink>{" on Palantir's developer community. An outside user could open a Workshop module but could not open a custom React application, because a redirect to its home page was blocked. Fixes were tried in more than one place, and the thread ends unresolved. The redirect URL check on my screens comes from the hosting documentation and is a different cause from the thread's."}
              </p>
              <p>
                {"Part of this already exists. Foundry's "}<ExtLink href={"https://www.palantir.com/docs/foundry/security/checking-permissions/"}>{"Check access panel"}</ExtLink>{" shows whether someone can reach a project, folder or file, and a "}<ExtLink href={"https://www.palantir.com/docs/foundry/consumer-mode/oauth-application-setup/"}>{"setup guide"}</ExtLink>{" points developers to it. Its documentation does not mention redirect URLs or scopes. Palantir's image of the "}<ExtLink href={"https://www.palantir.com/docs/foundry/developer-console/application-restrictions/"}>{"OAuth & restrictions page"}</ExtLink>{" also shows a \"Troubleshoot access\" button. What it does for a named person is unknown to me. What I add is one ordered list for one named person, covering the organisation, the role, the redirect URL, the scopes and the Ontology data, placed on Sharing & tokens."}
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
                  {"On Sharing & tokens, a developer picks a person and sees every check that person must pass to open the application, in the order they meet them. A failed check says what the person sees, why, and where to fix it, with a button to that setting. Each result shows when it was checked."}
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
              {"Imogen Hale owns a made-up application, Maintenance planner. Dev Marlow, a contractor at another made-up company, cannot open it."}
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
              src="/prototypes/palantir-why-they-cannot-open-it/index.html"
              title={"Interactive prototype: why they cannot open it"}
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
                    {"This is a working prototype of the access check. Pick the person who cannot open the application, read the failed check, fix the setting and check again."}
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
                {"I'm Bukunmi Isijola, a product designer who also builds. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 \"no contact form\" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users and wrote the design system used across the whole product."}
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
              {"The two screens of today's Developer Console are rebuilt from Palantir's documentation images, with Blueprint's published styles and icons. The access checks, their order and wording, and \"Blocked sign-ins\" are new design. The "}<ExtLink href={"https://www.palantir.com/docs/foundry/developer-console/application-metrics/"}>{"Metrics documentation"}</ExtLink>{" lists request volume, success rate and latency, so the platform would have to record blocked sign-ins for s06 to exist. Which page holds Redirect URLs is a guess from a documentation image of the wizard that creates an application. The system font stands in for the product's typeface. The \"Troubleshoot access\" button may already do part of this. Every company, person, application, address and time is made up."}
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
