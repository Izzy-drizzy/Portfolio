import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, CalendarClock, Clock } from 'lucide-react';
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
const IMG = '/images/petsathome/screens';
const STEP = 0.07;

// Native size of each screen in px. Each image is shown at its own ratio, never cropped or stretched.
const size: Record<string, [number, number]> = {
  r01: [2880, 4400],
  s01: [2880, 2960],
  s02: [2880, 2960],
  s03: [720, 2980],
  s04: [720, 2240],
  s05: [720, 2240],
  s06: [720, 2520],
  s07: [720, 2160],
};

// Screens that are narrower than a desktop page (a phone screen) are held to a phone width.
const narrow: Record<string, boolean> = { s03: true, s04: true, s05: true, s06: true, s07: true };

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The product page rebuilt from the live page: the dog food pack, the Purchase type cards One time at £51.99 and Subscribe and save at £46.79 with a Save 10% bar, and an Introductory Offer note under them",
  s01: "The product page with first delivery under £46.79, the bar reading Save 10%, then 5%, and a panel listing Pets Club price £51.99, First delivery £46.79, Every delivery after £49.39 and You pay today £46.79",
  s02: "The same panel switched to Click & Collect, with Every collection 10% off £46.79, You pay today £46.79 and the line Click & Collect is always free",
  s03: "The product page on a phone: the two purchase cards stacked, the panel at full width under them and the Add to basket button below",
  s04: "My subscription plans: the next delivery on Tuesday 15 December at £49.39 at today's price, a note on the first delivery, a Collect in store link, Skip this delivery above Edit delivery date and the two deliveries after it with their prices",
  s05: "A sheet asking Skip the delivery on Tuesday 15 December, saying nothing is charged and the plan stays active, with a box giving the next delivery as Tuesday 12 January 2027 at £49.39",
  s06: "A green line saying the delivery is skipped and the plan is still active, the row Tuesday 15 December, skipped with an Undo link, and the next delivery now Tuesday 12 January 2027",
  s07: "The next delivery reading £49.39 paid today, a note saying it is being prepared and can no longer be skipped, and a button offering to skip Tuesday 12 January 2027 instead",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Screen({ id, delay, loading }: { id: string; delay?: number; loading?: 'lazy' | 'eager' }) {
  const [w, h] = size[id];
  return <PhoneShot src={src(id)} alt={alts[id]} width={w} height={h} delay={delay} loading={loading} className={narrow[id] ? 'max-w-[20rem]' : ''} />;
}

const railSteps = [
  { title: "Both prices before subscribing.", body: <>{"The two purchase cards keep their size and layout. The Subscribe and save card gains a caption, \"first delivery\", and its bar reads \"Save 10%, then 5%\". Under the cards, where the introductory note sits today, a panel lists Pets Club price £51.99, First delivery 10% off £46.79, Every delivery after 5% off £49.39 and You pay today £46.79. A line says later deliveries are charged at the price on the day, so this can change."}</>, ids: ["s01"] },
  { title: "Home delivery or Click & Collect.", body: <>{"A control in the panel switches the table. With Click & Collect, the rows read Every collection 10% off £46.79 and You pay today £46.79, with \"Click & Collect is always free.\""}</>, ids: ["s02"] },
  { title: "The same choice on a phone.", body: <>{"At 360 wide the cards stack and the panel sits under them at full width."}</>, ids: ["s03"] },
  { title: "The next delivery, with its price.", body: <>{"In My subscription plans, the next delivery reads \"Tuesday 15 December, £49.39 at today's price, 5% off\". A note says the first delivery on Tuesday 17 November was £46.79 with the 10% introductory saving. A link offers \"Collect in store and pay £46.79\". \"Skip this delivery\" sits above \"Edit delivery date\", with the last day to do either. The two deliveries after it are listed with their dates and prices."}</>, ids: ["s04"] },
  { title: "Skip, before confirming.", body: <>{"\"Skip this delivery\" opens a sheet: \"Skip the delivery on Tuesday 15 December?\" It says nothing is charged for that delivery and the plan stays active. A box gives the next delivery, Tuesday 12 January 2027, at £49.39 at today's price."}</>, ids: ["s05"] },
  { title: "Skipped.", body: <>{"A green line says the delivery is skipped and the plan is still active. The row \"Tuesday 15 December, skipped\" has an Undo link, and the next delivery is now Tuesday 12 January 2027."}</>, ids: ["s06"] },
  { title: "Too late to skip.", body: <>{"On Saturday 12 December the next delivery reads \"£49.39 paid today\". A note says it is being prepared and can no longer be skipped, and a button offers to skip Tuesday 12 January 2027 instead."}</>, ids: ["s07"] },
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
  "I kept their two purchase cards and turned the small print into the panel under them. The page keeps its pattern, and the later price has a place.",
  "A price never appears without saying which delivery it is for. Every future one carries \"at today's price\", because the terms say a price can change before an order.",
  "I left the \"2 For £85\" strip alone. The terms I read do not say how it combines with the ongoing saving, so I did not guess.",
];

const tests = [
  "Do people know what their second delivery will cost before they subscribe? Show the current page and the panel to two groups and ask each what they would pay on the second delivery.",
  "Does the confirmation make skipping feel different from cancelling? Ask people to skip one delivery and then say what happens to their plan.",
  "How much of this does the real account already do? Compare the four account screens with the signed-in screens.",
];

const protoCaptions: Record<string, string> = {
  s01: "The product page, with both prices before subscribing. Pick Click & Collect to compare.",
  s02: "Click & Collect. Every collection is 10% off.",
  bridge: "Later, in Hannah's account. Click Continue.",
  s04: "The next delivery, with its price. Click Skip this delivery.",
  s05: "Skip, before confirming. Nothing is charged and the plan stays active.",
  s06: "Skipped. The plan is still active, and Undo puts it back.",
  s07: "Too late to skip. The delivery is being prepared.",
};

const protoJumps = [
  { screen: "s04", label: "The next delivery", icon: <CalendarClock size={14} /> },
  { screen: "s07", label: "Too late to skip", icon: <Clock size={14} /> },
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

export default function CaseStudyPetsAtHome() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Redesigning Subscribe and save for pet owners whose second delivery costs more than the first" description="Unsolicited concept, not affiliated with Pets at Home. On the product page, Subscribe and save gives the price of the first delivery and of every delivery after, for home delivery or Click & Collect, and the account gives each coming delivery its date and price." path="/for/petsathome" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">{"Redesigning Subscribe and save for pet owners whose second delivery costs more than the first"}</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                {"On the product page, Subscribe and save gives the price of the first delivery and of every delivery after, for home delivery or Click & Collect, and the account gives each coming delivery its date and price."}
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">{"Unsolicited concept, not affiliated with Pets at Home. Made for: UI Designer. December 2026."}</p>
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
                {"On a "}<ExtLink href={"https://www.petsathome.com/product/ava-veterinary-approved-optimum-health-large-breed-dry-adult-dog-food-chicken/7120074P"}>{"product page"}</ExtLink>{", the \"Purchase type\" choice has two cards, One time and Subscribe and save. For the AVA Optimum Health Large Breed dry dog food, 15kg, the live page on 2 December 2026 showed One time at £51.99 and Subscribe and save at £46.79, with a \"Save 10%\" bar. The page says you can add, swap, skip or cancel a subscription at any time."}
              </p>
              <p>
                {"The "}<ExtLink href={"https://www.petsathome.com/support/subscriptions-and-repeat-orders"}>{"help page"}</ExtLink>{" says a plan is managed under My subscription plans in the account, or in the app's subscribe and save tab. That page shows when the next order is due and which products it contains. A Skip button skips the next order, \"Edit delivery date\" moves it, and an order can no longer be skipped once payment has been taken. The "}<ExtLink href={"https://www.petsathome.com/terms-and-conditions"}>{"terms"}</ExtLink>{" say the price can go up or down before an order, and that later orders are charged 3 days after an advance notification email."}
              </p>
            </Reveal>
          </div>
          <figure className="m-0 mt-12">
            <RevealGroup className="grid grid-cols-1 gap-6">
              <Screen id="r01" delay={0} />
            </RevealGroup>
          </figure>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className="lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed">
              <p>
                {"The card says \"Save 10%\". The small print under it says the 10% is for the first home delivery, then 5% ongoing, or 10% with Click & Collect. The price of the later home deliveries is not shown. By arithmetic from £51.99 it is £49.39."}
              </p>
              <p>
                {"Subscriptions are a small share of what app reviewers write about, but the complaints are recent. Among the 200 most recent UK App Store reviews, from 15 May to 30 November 2026, 11 mention subscriptions and 5 of those rate 3 stars or lower. One says a subscription cannot be amended from the app, one calls it confusing and says existing subscribers do not keep the best discount, and one asks for a simple \"cancel this month\" button. The count is mine, from "}<ExtLink href={"https://itunes.apple.com/gb/rss/customerreviews/page=1/id=419575885/sortby=mostrecent/json"}>{"Apple's public reviews feed"}</ExtLink>{", and keyword matching is rough. Those reviews are about the app, which I could not see."}
              </p>
              <p>
                {"Pets at Home already lets people skip a delivery, and I did not see the signed-in screens. The help page says the plans page shows when the next order is due. It does not say whether the price is there too, so the real page may already show both."}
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
                  {"Subscribe and save shows the price of the first delivery and of every delivery after, for home delivery and for Click & Collect. In the account, each coming delivery shows its date and price together. Skipping one is my layout of the action that already exists, with a confirmation that names the next date, an Undo, and a state for when it is too late."}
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
              {"The example follows Hannah, a made-up customer who gets 15kg of dog food every 4 weeks. Today is Thursday 3 December 2026."}
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <Reveal delay={0.08}>
            <p className="mt-16 max-w-2xl text-sm text-[var(--text-400)] leading-relaxed">
              {"New text on these screens meets WCAG AA. The lowest ratio is 4.68 to 1, for the site's own green #008720 on white, and the purple pairs run from 6.64 to 7.46 to 1. Phone buttons are 48px tall and the other phone actions are at least 44px."}
            </p>
          </Reveal>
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
              src="/prototypes/petsathome-what-each-delivery-costs/index.html"
              title={"Interactive prototype: what each delivery costs"}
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
                    {"This is a working prototype of the product page and the account. Compare home delivery with Click & Collect, add the dog food, then open Hannah's account and skip a delivery."}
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
                {"I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users and wrote the design system used across the whole product. At Moolapay I designed a mobile cryptocurrency payments app and specified 4.7:1 contrast and 48px minimum touch targets. In Artbox HQ, the CRM my studio runs on, hand-checks found 7 of 8 \"no contact form\" claims were false, so I added a rule that a finding only reaches a prospect if the data proves it."}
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
              {"The product page is rebuilt from the public page as I saw it on 2 December 2026. The phone product page and every account screen are my own layout, because I did not see the real ones and had no app screens. Figtree stands in for TT Commons Pro, and Fraunces stands in for the heading face, which renders as a bold serif. I used no product photograph and no logo. The pack is my drawing, and the header says \"Pets at Home\" in plain text. The product name and its prices are as the live page showed them. The £49.39 later price is my arithmetic. The customer and all dates are made up. The last day to skip is made up too, because the terms do not say when the notification email goes out. I assumed 6 days before delivery and used the terms' 3 days to payment. The skip rule, \"Edit delivery date\" and the frequencies come from the help page, and the 3-day payment timing and \"Click & Collect is always free\" come from the terms. I did not see the signed-in My subscription plans screen, which may already do much of this."}
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
