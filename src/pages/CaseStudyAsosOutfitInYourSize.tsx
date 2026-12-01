import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeftRight, Bell, CircleCheck, PackageX, Play, Ruler, Shirt, ShoppingBag } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import ContactModal from '../components/ContactModal';
import SEO from '../components/SEO';
import { Reveal, RevealGroup } from '../components/concept/Reveal';
import PhoneShot from '../components/concept/PhoneShot';
import Float from '../components/concept/Float';
import Glow from '../components/concept/Glow';
import StepRail, { RailAside } from '../components/concept/StepRail';
import PrototypeFrame from '../components/concept/PrototypeFrame';
import ReadingProgress from '../components/concept/ReadingProgress';
import { FaintNumeral, NumberMarker } from '../components/concept/FaintNumeral';

// Unlisted page: not linked from Work or the home page, not in the sitemap, and marked noindex.
const IMG = '/images/asos-outfit-in-your-size/screens';
const W = 1080;
// Each screen keeps its own height, so no image is stretched or cropped.
const HEIGHTS: Record<string, number> = {"r01": 2340, "r02": 2352, "s01": 3522, "s02": 2340, "s03": 2340, "s04": 2340, "s04b": 2340, "s05": 2340, "s06": 2340, "s07": 2340, "s08": 2340};
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Stylist chat as a plain app screen on white, with the shopper's request in a dark bubble, a reply in a grey bubble, a photo of a sage overshirt with a heart and a Try on button, a second photo of a navy polo, and a prompt bar at the bottom",
  r02: "The My Orders screen on white, with an order marked We've sent it with a green progress bar, photos of a grey tee, blue jeans and trainers, and a Track parcel link, then a delivered order with a tan polo and black loafers",
  s01: "The Stylist reply with photos of four pieces in a grid: a sage overshirt and a navy polo in the shopper's size, tailored trousers marked out of stock in your size with the price struck through, and loafers with 2 left in your size, then a total of £125.00 for three pieces and buttons to see the pieces or add three pieces to the bag",
  s02: "A sheet over the chat listing the four pieces with a photo, the price in the chosen size, a size box and a stock line for each, a note that the sizes come from orders the shopper kept, and a Swap button on the out-of-stock trousers",
  s03: "A sheet with three similar trousers in stock in W32 L32, each with a photo, its price and the outfit total it would give, the slate pair tagged closest match, and a Choose button on each",
  s04: "A sheet explaining why size M was chosen for the knitted polo, with the orders it came from and a size list where each size shows its own price, XS out of stock and M ticked",
  s04b: "The same sheet with S ticked in the size list, showing £32.00 against £28.00 for M before anything is added, with buttons to use S or keep M",
  s05: "The pieces sheet after the swap, with the slate trousers in stock, all four pieces in the shopper's size, a total of £165.00 and a green button to add the outfit to the bag",
  s06: "The bag with the four pieces under the outfit's name, each with a photo, its price, a size box and a Remove link, then the sub-total of £165.00 and a green Checkout button",
  s07: "A Stylist message saying nothing similar is in stock, with photos of the three pieces that can be bought, a total of £125.00, a green button to add them to the bag and a grey button to be told when W32 L32 is back",
  s08: "A later Stylist message saying the tailored trousers are back in W32 L32, with a photo of the trousers, the time stock was checked, an outfit total of £163.00 and a button to add them to the outfit",
};

const src = (id: string) => `${IMG}/${id}.webp`;

function Shown({ id, loading, delay, reveal, className }: { id: string; loading?: 'lazy' | 'eager'; delay?: number; reveal?: boolean; className?: string }) {
  return <PhoneShot src={src(id)} alt={alts[id]} width={W} height={HEIGHTS[id]} loading={loading} delay={delay} reveal={reveal} className={className} />;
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
  { title: "The outfit.", body: "The Stylist replies with an outfit of four pieces, each with a photo. Each piece shows its price in the shopper's size, and a line under it: \"In your size\", \"2 left in your size\" or \"Out of stock in your size\". Here the tailored trousers are out of stock in W32 L32. The total counts only the pieces that can be bought: £125.00 for three.", ids: ["s01"] },
  { title: "The pieces.", body: "The shopper taps \"See the pieces\". A sheet lists each piece with its size already chosen. A line at the top says the sizes come from orders the shopper kept, and that any of them can be changed. The out-of-stock trousers have a Swap button.", ids: ["s02"] },
  { title: "Swap.", body: "Swap shows three similar trousers that are in stock in W32 L32. Each one shows its price and what the outfit would cost in total with it.", ids: ["s03"] },
  { title: "Why this size.", body: "Tapping the size on the polo opens a sheet that explains it. The shopper kept M in four orders, and sent L back once. If they choose S instead, the sheet shows that S costs £32.00, against £28.00 for M. It shows this before anything is added to the bag.", ids: ["s04", "s04b"] },
  { title: "After the swap.", body: "Now all four pieces are in the shopper's size. The total is £165.00, and one button adds the whole outfit to the bag.", ids: ["s05"] },
  { title: "The bag.", body: "In the bag, the four pieces sit under the outfit's name. Each one can be removed by itself.", ids: ["s06"] },
];

const decisions = [
  "An outfit never shows a piece without saying whether the shopper can buy it in their size.",
  "The price on each piece is the price in the chosen size. If another size costs more, the screen says so before it is added.",
  "The shopper can see where each size came from, and change it.",
];

const tests = [
  "Do shoppers trust sizes taken from their orders? Watch how often they open the sheet that explains a size, and how often they change it.",
  "Do outfits checked for size get returned less? Compare return rates for outfits bought this way with pieces bought one by one.",
  "How recent does the stock check need to be? Find out how often a piece sells out between the Stylist's reply and the bag.",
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
  s01: "The outfit. Each piece says whether it is in your size. Tap See the pieces.",
  s02: "The pieces, with sizes from orders you kept. Tap Swap.",
  s03: "Swap. Three trousers that are in stock in W32 L32. Choose the closest match.",
  s04: "Why this size. Where M came from. Tap S to see its price.",
  s04b: "S costs more, and the screen says so before anything is added.",
  s05: "After the swap. All four pieces are in your size. Tap the polo's size, or add the outfit to the bag.",
  s06: "The bag. The four pieces sit under the outfit's name.",
  s07: "Nothing similar is in stock. Take the outfit without that piece, or ask to be told when it is back.",
  s08: "Back in stock, with the time stock was checked.",
};

const protoJumps = [
  { screen: "s01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "The pieces", icon: <Shirt size={14} /> },
  { screen: "s03", label: "Swap", icon: <ArrowLeftRight size={14} /> },
  { screen: "s04", label: "Why this size", icon: <Ruler size={14} /> },
  { screen: "s05", label: "After the swap", icon: <CircleCheck size={14} /> },
  { screen: "s06", label: "The bag", icon: <ShoppingBag size={14} /> },
  { screen: "s07", label: "Nothing similar", icon: <PackageX size={14} /> },
  { screen: "s08", label: "Back in stock", icon: <Bell size={14} /> },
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
const bodyCol = 'lg:col-span-7 lg:col-start-6 space-y-4 text-sm text-[var(--text-400)] leading-relaxed';

export default function CaseStudyAsosOutfitInYourSize() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing size-checked outfits for shoppers buying a whole look" description="Unsolicited concept, not affiliated with ASOS. The Stylist checks every piece in the shopper's size before suggesting an outfit, and a sold-out piece can be swapped for one in stock." path="/for/asos" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing size-checked outfits for shoppers buying a whole look</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                The Stylist checks every piece in the shopper's size before suggesting an outfit, and a sold-out piece can be swapped for one in stock.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with ASOS. Made for: Senior Product Designer (Mobile). November 2026.</p>
            </Reveal>
            <Reveal delay={0.24}>
              <a href="#prototype" onClick={goToPrototype} className="inline-flex items-center gap-1.5 rounded text-sm text-[#F45D01] underline underline-offset-2 decoration-[#F45D01]/40 hover:decoration-[#F45D01] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text)]">
                Try the prototype
                <ArrowDown size={14} aria-hidden="true" />
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:pl-10">
            <div className="relative mx-auto lg:mx-0 w-[62%] max-w-[17rem] px-1 pb-4">
              <Glow />
              <Reveal delay={0.1} y={22}>
                <Float amplitude={4} duration={7.5}><Shown id="s01" loading="eager" reveal={false} /></Float>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── What the product does today ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">What the product does today</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
<p>
                The ASOS app has an AI Stylist. An image on the <ExtLink href="https://apps.apple.com/gb/app/asos/id457876088">App Store page</ExtLink> shows its chat: a request, a reply, a product card and a Try on button. In May 2026 ASOS also <ExtLink href="https://www.asosplc.com/news-and-media/latest-news/asos-launches-asos-stylist-app-in-chatgpt/">launched the Stylist inside ChatGPT</ExtLink>. There, shoppers browse complete looks by category, occasion or trend, and go to ASOS to buy. ASOS has a separate Fit Assistant that recommends a size on some products.
              </p>
              <p>
                The job posting for this role centres on shopping for whole outfits, in a way that feels like working with a personal stylist.
              </p>
              <figure className="m-0 pt-4">
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <Shown id="r01" />
                  <Shown id="r02" />
                </div>
                <figcaption className="pt-3 text-xs text-[var(--text-500)] leading-relaxed">The Stylist chat and My Orders, redrawn from ASOS's App Store images with stock photos.</figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
<p>
                An outfit is only useful if you can buy it. In recent App Store reviews, one UK shopper describes filtering by size and seeing one price, then seeing a higher price after choosing the size. Two reviewers say a back-in-stock alert arrived for something that was not available. Returns are the most common complaint in low ratings since June. Since January 2026, ASOS has also shown each customer their own return rate. These are a handful of reviews among a very large number.
              </p>
              <p>
                I found no public sign that the Stylist checks its suggestions against the shopper's own size before it shows them. I worked from the App Store images and did not open the logged-in app for this, so the Stylist may already do this.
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
                  When the Stylist suggests an outfit, it has already checked every piece in the shopper's size. Each piece shows the price for that size and whether it is in stock. A piece that is sold out can be swapped for one that is in stock, and the whole outfit goes to the bag in one step.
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
              The example follows one shopper. They ask the Stylist for something smart for a friend's birthday dinner on Saturday, not a suit. The orders they kept give their sizes: M in tops, W32 L32 in trousers and UK 8 in shoes.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                Sometimes nothing similar is in stock. Then the Stylist says so and offers the outfit without that piece. It also offers to tell the shopper when their size is back. When it is, the message says what time the stock was checked.
              </p>
            )}
          >
            <div className={stripClass(2)}>
              {['s07', 's08'].map((id, i) => (
                <div key={id} className={stripItem}>
                  <Shown id={id} delay={i * STEP} />
                </div>
              ))}
            </div>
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
              src="/prototypes/asos-outfit-in-your-size/index.html"
              title="Interactive prototype: an outfit in your size"
              width={360}
              height={780}
              frame="phone"
              jumps={protoJumps}
              jumpsLabel="Jump to a state"
              captions={protoCaptions}
              initialScreen="s01"
              hint="Follow the orange hints inside the phone. Nothing is sent or stored."
              hints
              restartLabel="Start again"
              intro={
                <div className="space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                    This is a working prototype of the Stylist. Open the pieces, swap the sold-out trousers, change a size, and add the outfit to the bag.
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
                I'm Bukunmi Isijola, a product designer who also builds. At Hobpay I owned end-to-end design for a consumer fintech platform serving 10,000+ users. I rebuilt its core transaction flows, and bill payment completion went from 45% to 85%. At Moolapay I designed a mobile cryptocurrency payments app and cut its send flow from 7 steps to 3.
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
              The first two screens are redrawn from App Store images of the Stylist chat and My Orders, with stock photos in place of the products those images show. Everything else is my design, including the chat's top bar and white background, the sheets and the bag, because none of those can be seen in public. The size history is data I assume ASOS holds from past orders. The clothes are stock photos and are not ASOS products. Jost stands in for the app's typeface. The shopper, the pieces, the prices, the stock and the times are made up.
            </p>
            <p className="mt-3 text-xs text-[var(--text-500)] leading-relaxed">
              Photos are from Pexels, by BD Jewel, Sueda Güzeldere, Ron Lach, Aravind Kowtharapu, Ayush Karandikar, vazhnik, José Martin Segura Benites, Monstera Production, eduardo199o9, Katana, mohamed abdelghaffar and Akingbola Opeyemi.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
