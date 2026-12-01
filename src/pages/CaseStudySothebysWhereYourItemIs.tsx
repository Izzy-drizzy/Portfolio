import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, BadgeCheck, CircleX, ClipboardCheck, Images, ListOrdered, Package, Play, Smartphone } from 'lucide-react';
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
const IMG = '/images/sothebys-where-your-item-is/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 4660],
  r02: [2880, 2680],
  s01: [2880, 1720],
  s02: [2880, 2240],
  s03: [2880, 2880],
  s06: [2880, 1640],
  s07: [2880, 1660],
  s04: [2880, 2600],
  s05: [2880, 2220],
  s08: [780, 3300],
};

// Screens that are narrower than a desktop page (a phone screen) are held to a phone width.
const narrow: Record<string, boolean> = { s08: true };

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Sell with Sotheby's page as it is today: a dark blue banner, three steps to describe the item, upload 3 to 5 photos and review and submit, the categories Sotheby's sells, a band of sell-through figures and a row of success stories",
  r02: "A Sotheby's lot page as it is today: a steel chronograph wristwatch on a fern, a gallery of four photographs, the estimate of 3,000 to 5,000 GBP and a Log in to view results button",
  s01: "Your submissions: the inherited chronograph watch marked With a Watches specialist, with the line You will hear by Friday 18 December and a View submission button, above an older tea set marked Not suited for sale",
  s02: "One submission: the watch's page naming Tobias in Watches, the answer due Friday 18 December 2026 and a dated record of Received, Sent to Watches and Specialist reviewing",
  s03: "Two more photographs: Tobias asks for the movement and a close view of its balance, says the answer date stays Friday 18 December if they arrive by Friday 4 December, and offers a Send photographs button",
  s06: "The specialist's queue: 9 open Watches submissions by due date, the two late ones at the top in red, and the watch marked Seller replied",
  s07: "The review: a Your decision section with Propose chosen and an estimate, beside a panel headed What the seller will read that previews the message word for word",
  s04: "Estimate ready: a message dated Wednesday 2 December 2026 giving a non-binding estimate of 4,000 to 6,000 GBP for Fine Watches, London, March 2027, with the next steps to accept or decline, sign the Consignment Agreement and arrange delivery",
  s05: "Declined: a message from Imogen, a Silver specialist, with the reason and the next steps, including a formal valuation through Valuation Services",
  s08: "The watch's page on a phone, with the specialist, the answer date and the dated record in one column",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} className={narrow[id] ? 'max-w-[20rem]' : ''} />;
}

const railSteps = [
  { title: "Your submissions.", body: <>{"The watch is marked \"With a Watches specialist\" and says \"You will hear by Friday 18 December.\" An older submission, a silver-plated tea set, is marked \"Not suited for sale\"."}</>, ids: ["s01"] },
  { title: "One submission.", body: <>{"The watch's page names Tobias in Watches, with the answer due Friday 18 December 2026. A dated record shows Received, Sent to Watches and Specialist reviewing."}</>, ids: ["s02"] },
  { title: "Two more photographs.", body: <>{"On Tuesday 1 December Tobias asks for the movement, the mechanism inside the case, and a close view of its balance. If they arrive by Friday 4 December, the answer date stays Friday 18 December."}</>, ids: ["s03"] },
  { title: "The specialist's queue.", body: <>{"Tobias's tool lists 9 open Watches submissions by due date. The two late ones sit at the top in red, marked 10 and 6 business days past due. The watch shows \"Seller replied\"."}</>, ids: ["s06"] },
  { title: "The review.", body: <>{"Under \"Your decision\" Tobias picks Propose, with an estimate of 4,000 to 6,000 GBP for Fine Watches, London, March 2027. A panel headed \"What the seller will read\" previews it word for word."}</>, ids: ["s07"] },
  { title: "Estimate ready.", body: <>{"The seller gets that message, dated Wednesday 2 December 2026, which says the estimate is non-binding. The next steps are to accept or decline, sign the Consignment Agreement (the contract for the sale) with Tobias, and arrange delivery."}</>, ids: ["s04"] },
  { title: "Declined.", body: <>{"Imogen, a Silver specialist, answers on the tea set: \"We are not able to offer this at auction\". The reason says the Silver sales take pieces estimated above what this is likely to reach. Next steps include a formal valuation through Valuation Services."}</>, ids: ["s05"] },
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
  { id: "s08", text: <>{"The watch's page also works on a phone."}</> },
];

const decisions = [
  "Every submission has a date the seller will hear by, and the queue is sorted by that date.",
  "A decline always carries a reason and a next step.",
  "The specialist writes once. What Tobias chooses in the review is what the seller reads.",
];

const tests = [
  "Does a dated answer cut messages asking for news? Compare departments with and without dates.",
  "Can a department keep a date set at 15 business days? Count late items in one department over a month.",
  "Does a reason make a decline easier to accept? Read what declined sellers write back.",
];

const protoCaptions: Record<string, string> = {
  s01: "Your submissions. Each one says who has it and when you will hear. Click View submission.",
  s02: "One submission. The specialist, the answer date and a dated record.",
  s03: "Two more photographs. Send them by Friday 4 December and the answer date stays.",
  s04: "Estimate ready. A non-binding estimate, a proposed sale and what happens next.",
  s05: "Declined, with a reason and what the seller can do next.",
  s06: "The specialist's queue, sorted by due date. Open the watch.",
  s07: "The review. What the specialist chooses is what the seller reads.",
  s08: "The same page on a phone.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "One submission", icon: <Package size={14} /> },
  { screen: "s03", label: "Two more photographs", icon: <Images size={14} /> },
  { screen: "s04", label: "Estimate ready", icon: <BadgeCheck size={14} /> },
  { screen: "s05", label: "Declined", icon: <CircleX size={14} /> },
  { screen: "s06", label: "The specialist's queue", icon: <ListOrdered size={14} /> },
  { screen: "s07", label: "The review", icon: <ClipboardCheck size={14} /> },
  { screen: "s08", label: "On a phone", icon: <Smartphone size={14} /> },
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

export default function CaseStudySothebysWhereYourItemIs() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing Sotheby's answer date for sellers waiting to hear back" description="Unsolicited concept, not affiliated with Sotheby's. Each submission names its specialist and the date the seller will hear by, with a reason for any decline." path="/for/sothebys" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">{"Designing Sotheby's answer date for sellers waiting to hear back"}</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                {"Each submission names its specialist and the date the seller will hear by, with a reason for any decline."}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">{"Unsolicited concept, not affiliated with Sotheby's. Made for: Senior Product Designer. November 2026."}</p>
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
                {"The "}<ExtLink href={"https://www.sothebys.com/en/sell"}>{"Sell with Sotheby's page"}</ExtLink>{" promises three steps in under 10 minutes: describe the item, upload 3 to 5 photos, then review and submit. A "}<ExtLink href={"https://help.sothebys.com/en/support/solutions/articles/44002297440-what-happens-after-i-submit-my-item-"}>{"help article"}</ExtLink>{" says the seller then gets a reference code and a confirmation email. A non-binding estimate follows by email within 15 to 20 business days. Status updates and specialist messages appear in the Seller Portal."}
              </p>
              <p>
                {"I saw the public sell page, a lot page and the "}<ExtLink href={"https://help.sothebys.com"}>{"help centre"}</ExtLink>{". The portal and staff tools need an account, so I have not seen them."}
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
                {"Sotheby's has 114 reviews on "}<ExtLink href={"https://uk.trustpilot.com/review/sothebys.com"}>{"Trustpilot"}</ExtLink>{", and 83% are one-star. Six, dated 13 July to 24 November 2026, describe items declined, an hour of forms with no valuation, and slow answers. That is a handful, read through a summarising tool. Trustpilot notes that Sotheby's has not recently invited reviews, so the sample may lean negative."}
              </p>
              <p>
                {"The portal already shows status updates and messages. I could not find in public which specialist has the item, a date the seller will hear by, or a request for photographs that says what it does to that date. The help centre says items not suited for sale get no estimate, and it does not promise a reason."}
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
                  {"Each submission names the specialist who has it and the date the seller will hear by. A request for more photographs says what happens to that date. A decline comes with a reason and what the seller can do next. Specialists answer from one queue, and what they choose there is what the seller reads."}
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
              {"A seller submitted an inherited steel chronograph wristwatch, circa 1965, on Friday 27 November 2026."}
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
              src="/prototypes/sothebys-where-your-item-is/index.html"
              title={"Interactive prototype: where your item is"}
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
                    {"This is a working prototype of the seller's pages. Open the watch, check for updates, send the two photographs and read the estimate."}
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
              {"The two screens of today's site are rebuilt from screenshots, with a made-up lot and success stories. The seller pages are my layouts for a portal I have not seen. The specialist's screens are an invented internal tool. Source Serif 4 stands in for Mercury Display, and Libre Franklin for Benton Sans. The photographs are from Pexels, with the maker's name blurred on the watch. The 15 to 20 business days, the Consignment Agreement and Valuation Services come from Sotheby's help pages. A fixed answer date is my proposal, set at 15 business days, the low end of the range Sotheby's publishes. Keeping the date when photographs arrive in time, the statuses, the queue and the decline reason are made up. Sotheby's states no minimum value, and a reason with every decline would be its policy decision. Every person, item, estimate, sale and date is made up. The portal may already show some of this."}
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
