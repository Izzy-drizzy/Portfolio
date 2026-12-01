import { Fragment, useState, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeftRight, Car, CircleOff, Hourglass, MapPin, Play, Smartphone, UserRoundCheck } from 'lucide-react';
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
const IMG = '/images/blacklane-chauffeur-confirmed/screens';
const W = 720;
// Each screen keeps its own height, so no image is stretched or cropped.
const HEIGHTS: Record<string, number> = { r01: 1560, r02: 1560, s01: 2500, s02: 2370, s03: 2124, s04: 2128, s05: 2238, s06: 2158, s07: 1560 };
const STEP = 0.07; // seconds between screens in a row

const linkClass = 'underline underline-offset-2 decoration-[var(--border-md)] hover:text-[var(--text)] hover:decoration-[#F45D01]';

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>;
}

const alts: Record<string, string> = {
  r01: "The Blacklane home screen rebuilt from App Store images, with a welcome, a portrait of a man in the back of a car, Let's start your journey and an Enter your destination field",
  r02: "The Confirm reservation screen rebuilt from App Store images, with a map from Heathrow to Mayfair, the pickup and drop-off times, Business Class, a card, a total of £148.00 and a Book now button",
  s01: "The ride screen with a car photo, a Chauffeur confirmed status, the chauffeur's name and car, when he was confirmed, and a Still to come list with the next steps and their times",
  s02: "The ride screen with a Not confirmed yet status, the time a chauffeur will be confirmed by, and a card listing what the guest can do if that time passes",
  s03: "The ride screen on the day with a Waiting for you status, the flight landing time, the pickup time that moved earlier, the wait time that runs to 8:02 pm and a list of where to walk",
  s04: "The ride screen with a Chauffeur change status saying the chauffeur is no longer available, a new time to be confirmed by, and three choices with Keep my ride and wait first",
  s05: "The ride screen with a new chauffeur confirmed before the time the screen gave, and a card saying nothing else has changed, with the class and price repeated",
  s06: "The ride screen with a Ride cancelled status, a message that nothing has been charged, and ways to reach the Care Team or book a new ride",
  s07: "A phone lock screen with a notification saying the chauffeur is waiting at the exit and showing the wait time left",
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
  { title: "Not confirmed yet.", body: "A week before the ride, the status reads \"Not confirmed yet\", checked at 10:12 am. The headline says the chauffeur will be confirmed by Friday 11 December, 6:40 pm. A card called \"If that time passes\" lists what Jordan could then do: keep the ride and wait for a chauffeur, choose another class or cancel at no charge.", ids: ["s02"] },
  { title: "Chauffeur confirmed.", body: "The status reads \"Chauffeur confirmed\", with Daniel K. and a \"Mercedes E-Class or similar\", confirmed Friday 11 December, 2:05 pm. \"Still to come\" lists what happens next and when, such as live tracking from 6:50 pm on Saturday.", ids: ["s01"] },
  { title: "On the day.", body: "At 6:52 pm the status reads \"Waiting for you\". The flight landed at 6:32 pm, so pickup moved from 7:10 pm to 7:02 pm, and the wait time runs to 8:02 pm. \"Where to walk\" leads Jordan to the exit after baggage claim and the sign with Jordan's name.", ids: ["s03"] },
  { title: "A change.", body: "On the other path, the chauffeur drops out. At 4:12 pm the status reads \"Chauffeur change\" and the headline says \"Your chauffeur is no longer available\". A new one will be confirmed by 5:10 pm, at the same class and price. \"Keep my ride and wait\" is the main choice, above choosing another class or cancelling at no charge.", ids: ["s04"] },
  { title: "A new chauffeur.", body: "At 4:34 pm the status is \"Chauffeur confirmed\" again, now with Tomas R., before 5:10 pm, the time the screen gave. A card headed \"Nothing else has changed\" repeats the class and the £148.00 price.", ids: ["s05"] },
];

const decisions = [
  "The ride always shows one status in words, with the time it was last checked.",
  "A ride without a chauffeur always shows a time by which one will be confirmed, and what happens if that time passes.",
  "Bad news comes with choices that still work, with keeping the ride first. The one warning colour always has an icon and a word beside it.",
];

const tests = [
  "Does a confirmation time calm guests or worry them? Show the screen to guests with an airport pickup coming up and ask what they would do.",
  "What time can operations promise? Check past rides for how late chauffeurs are assigned and reassigned.",
  "Which choice do guests take when a chauffeur drops out? In a small trial, count how many keep the ride and how often a new chauffeur is confirmed in time.",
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
  r01: "Home, rebuilt from App Store images. Tap Enter your destination.",
  r02: "Confirm reservation, rebuilt from App Store images. Tap Book now.",
  s02: "Not confirmed yet, with the time a chauffeur will be confirmed by.",
  s01: "Chauffeur confirmed, and what is still to come.",
  s03: "On the day. The chauffeur is waiting, and the wait time runs to 8:02 pm.",
  s04: "A change. The chauffeur is no longer available. Tap Keep my ride and wait.",
  s05: "A new chauffeur, before the time the screen gave.",
  s06: "No chauffeur found. The ride is cancelled and nothing is charged.",
  s07: "The lock screen, with the wait time left.",
};

const protoJumps = [
  { screen: "r01", label: "Start", icon: <Play size={14} /> },
  { screen: "s02", label: "Not confirmed yet", icon: <Hourglass size={14} /> },
  { screen: "s01", label: "Chauffeur confirmed", icon: <Car size={14} /> },
  { screen: "s03", label: "On the day", icon: <MapPin size={14} /> },
  { screen: "s04", label: "A change", icon: <ArrowLeftRight size={14} /> },
  { screen: "s05", label: "A new chauffeur", icon: <UserRoundCheck size={14} /> },
  { screen: "s06", label: "No chauffeur found", icon: <CircleOff size={14} /> },
  { screen: "s07", label: "On the lock screen", icon: <Smartphone size={14} /> },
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

export default function CaseStudyBlacklaneChauffeurConfirmed() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SEO title="Designing choices for guests whose chauffeur drops out before pickup" description="Unsolicited concept, not affiliated with Blacklane. The ride screen says in words whether a chauffeur is confirmed, with choices if that changes." path="/for/blacklane" noindex />
      <Navigation onOpenContact={() => setContactOpen(true)} />
      <ReadingProgress />
      <main>

        {/* ── Hero ── */}
        <section className="pt-28 pb-16 px-7 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center overflow-hidden">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <Reveal delay={0}><h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15]">Designing choices for guests whose chauffeur drops out before pickup</h1></Reveal>
            <Reveal delay={0.08}>
              <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                The ride screen says in words whether a chauffeur is confirmed, with choices if that changes.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-xs text-[var(--text-500)] leading-relaxed">Unsolicited concept, not affiliated with Blacklane. Made for: Senior Product Designer. November 2026.</p>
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
                In the Blacklane guest app, people book a chauffeur in advance, with a pickup, a time and a service class such as Business Class (<ExtLink href="https://www.blacklane.com/en/airport-transfer/">airport page</ExtLink>). For an airport pickup they add a flight number.
              </p>
              <p>
                I worked from App Store images and public pages, without opening the signed-in app. I have not seen a ride screen, the list of rides or the tab bar.
              </p>
              <div className="pt-4">
                <div className="mx-auto md:mx-0 max-w-[26rem]">
                  <div className="grid grid-cols-2 gap-4">
                    <Shown id="r01" />
                    <Shown id="r02" delay={STEP} />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── The gap ── */}
        <section className={sectionClass}>
          <div className={split}>
            <Reveal className="lg:col-span-4"><h2 className="text-2xl font-medium">The gap</h2></Reveal>
            <Reveal delay={0.08} className={bodyCol}>
              <p>
                Part of this already exists, and the help centre says what happens after booking. A confirmation email arrives right after booking, then a "Chauffeur assigned" email and text message (<ExtLink href="https://help.blacklane.com/en/articles/2689417-when-do-i-receive-my-booking-confirmation">confirmation</ExtLink>). The chauffeur's details arrive 60 to 90 minutes before pickup. A ride counts as confirmed even before a chauffeur is assigned, and chauffeurs may be assigned or reassigned at short notice (<ExtLink href="https://help.blacklane.com/en/articles/17001901-ride-logistics-and-pickup-your-complete-guide">ride logistics guide</ExtLink>). Live tracking opens 20 minutes before pickup (<ExtLink href="https://help.blacklane.com/en/articles/6848696-can-i-track-my-chauffeur-s-location">tracking</ExtLink>). The guest gets one hour of complimentary wait time from the scheduled pickup (<ExtLink href="https://help.blacklane.com/en/articles/2687013-how-long-will-the-chauffeur-wait-for-me">wait time</ExtLink>), and can cancel free of charge up to one hour before (<ExtLink href="https://help.blacklane.com/en/articles/3810157-what-is-the-cancellation-policy-and-how-can-i-cancel-my-ride">cancellation policy</ExtLink>).
              </p>
              <p>
                I could not find, on any public page, a status the guest can see that says whether a chauffeur is confirmed, with a time by which one will be. I also found no message with choices for when a chauffeur drops out, and nothing on what Blacklane does when no chauffeur is found.
              </p>
              <p>
                On <ExtLink href="https://www.trustpilot.com/review/blacklane.com">Trustpilot</ExtLink> in November 2026, one guest says the chauffeur never came to the airport, and another says the chauffeur read their texts and never arrived. In a US App Store review from 4 November 2025, a guest says the app showed only where to go, until an email said no chauffeur had been found.
              </p>
              <p>
                These are a handful among many thousands of rides. The <ExtLink href="https://apps.apple.com/gb/app/blacklane-book-private-rides/id524123600">guest app</ExtLink> is rated 4.88 from 5,868 ratings, and Blacklane scores 4.4 from 8,668 reviews on Trustpilot. Part of the cause is operations, which a screen cannot fix, though a screen can stop the guest finding out late.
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
                  The ride screen says in words whether a chauffeur is confirmed, and when it last checked. Before one is assigned, it gives a time by which one will be. If the chauffeur drops out, the app says so at once and offers choices while they still work.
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
              The example follows Jordan Ellis, a made-up guest landing at Heathrow Terminal 5 on flight ZZ 482 on Saturday 12 December, with a Business Class ride booked to a hotel in Mayfair.
            </p>
          </Reveal>
          <StepRail steps={railSteps} />
          <RailAside
            className="mt-16"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                On the lock screen, a notification at 7:12 says Daniel K. is waiting at the exit, with 50 minutes of wait time left.
              </p>
            )}
          >
            <div className={stripClass(1)}>
              <div className={stripItem}>
                <Shown id="s07" />
              </div>
            </div>
          </RailAside>
          <RailAside
            className="mt-10"
            text={(
              <p className="text-sm text-[var(--text-400)] leading-relaxed">
                If no chauffeur is found by 5:10 pm, the status reads "Ride cancelled". The screen says Blacklane has cancelled the ride and Jordan has not been charged. Under "What you can do now" it offers the Care Team, Blacklane's support team, by chat or phone, and booking a new ride.
              </p>
            )}
          >
            <div className={stripClass(1)}>
              <div className={stripItem}>
                <Shown id="s06" />
              </div>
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
              src="/prototypes/blacklane-chauffeur-confirmed/index.html"
              title="Interactive prototype: a ride with its chauffeur status in the Blacklane app"
              width={360}
              height={780}
              frame="phone"
              jumps={protoJumps}
              jumpsLabel="Jump to a state"
              captions={protoCaptions}
              initialScreen="r01"
              hint="Follow the orange hints inside the phone. Nothing is sent or stored."
              hints
              restartLabel="Start again"
              intro={
                <div className="space-y-4">
                  <h2 id="prototype-heading" tabIndex={-1} className="text-2xl font-medium outline-none">See how the feature works for yourself</h2>
                  <p className="text-sm text-[var(--text-400)] leading-relaxed max-w-md">
                    This is a working prototype of a ride. Book it, see the chauffeur confirmed and skip ahead to the day. The chips marked Prototype move time forward.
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
              The home screen and "Confirm reservation" are rebuilt from App Store images. The lower part of "Confirm reservation" is guessed, because the images stop at "Pickup notes". The ride screens are my design. Blacklane may already show some of this in the signed-in app. The rules the screens state as fact, such as the hour of wait time and tracking 20 minutes before pickup, come from the help centre. These are proposals I made up: the status labels, every time by which Blacklane confirms or replaces a chauffeur, the promise that a ride Blacklane cancels is not charged, what the Care Team can do, and the offer of another class. Newsreader stands in for Blacklane's serif, PP Fragment. Geist is the interface type on Blacklane's site. The guest, flight, hotel, chauffeurs, price and card are made up, and the photographs are from Pexels.
            </p>
          </Reveal>
        </section>

      </main>
      <Footer />
      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
