import {StrictMode, Suspense, lazy, useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './context/ThemeContext';
import App from './App.tsx';
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.tsx'));
const Work = lazy(() => import('./pages/Work.tsx'));
const About = lazy(() => import('./pages/About.tsx'));
const CaseStudyHobpay = lazy(() => import('./pages/CaseStudyHobpay.tsx'));
const CaseStudyMoolapay = lazy(() => import('./pages/CaseStudyMoolapay.tsx'));
const CaseStudyHealf = lazy(() => import('./pages/CaseStudyHealf.tsx'));
const CaseStudyLeadTrader = lazy(() => import('./pages/CaseStudyLeadTrader.tsx'));
const CaseStudyEdusmart = lazy(() => import('./pages/CaseStudyEdusmart.tsx'));
const CaseStudyHealfZone2 = lazy(() => import('./pages/CaseStudyHealfZone2.tsx'));
const CaseStudyUrbanNest = lazy(() => import('./pages/CaseStudyUrbanNest.tsx'));
const CaseStudyFreshRoute = lazy(() => import('./pages/CaseStudyFreshRoute.tsx'));
const CaseStudyNexora = lazy(() => import('./pages/CaseStudyNexora.tsx'));
const CaseStudySpotifySoundMatch = lazy(() => import('./pages/CaseStudySpotifySoundMatch.tsx'));
const CaseStudyMonzoLeftToSpend = lazy(() => import('./pages/CaseStudyMonzoLeftToSpend.tsx'));
const CaseStudyEngineIdPhoto = lazy(() => import('./pages/CaseStudyEngineIdPhoto.tsx'));
const CaseStudyMetaviewSpotCheck = lazy(() => import('./pages/CaseStudyMetaviewSpotCheck.tsx'));
const CaseStudyGearsetAbandonFeature = lazy(() => import('./pages/CaseStudyGearsetAbandonFeature.tsx'));
const CaseStudyCorgiContractCheck = lazy(() => import('./pages/CaseStudyCorgiContractCheck.tsx'));
const CaseStudyGranolaRecordingStatus = lazy(() => import('./pages/CaseStudyGranolaRecordingStatus.tsx'));
const CaseStudyDuffelAssistantRecord = lazy(() => import('./pages/CaseStudyDuffelAssistantRecord.tsx'));
const CaseStudyViberMoneyThatWaits = lazy(() => import('./pages/CaseStudyViberMoneyThatWaits.tsx'));
const CaseStudyArvaCheckStates = lazy(() => import('./pages/CaseStudyArvaCheckStates.tsx'));
const CaseStudyMonumentHowFarItCanFall = lazy(() => import('./pages/CaseStudyMonumentHowFarItCanFall.tsx'));
const CaseStudyLetlyWhereTheRentIs = lazy(() => import('./pages/CaseStudyLetlyWhereTheRentIs.tsx'));
const CaseStudyFreshaCheckThisFee = lazy(() => import('./pages/CaseStudyFreshaCheckThisFee.tsx'));
const CaseStudyAsosOutfitInYourSize = lazy(() => import('./pages/CaseStudyAsosOutfitInYourSize.tsx'));
const CaseStudyBeamCheckBeforeYouCopy = lazy(() => import('./pages/CaseStudyBeamCheckBeforeYouCopy.tsx'));
const CaseStudySpruceInputsNobodyChecked = lazy(() => import('./pages/CaseStudySpruceInputsNobodyChecked.tsx'));
const CaseStudyAlphaSenseWhatTheResearchAssumed = lazy(() => import('./pages/CaseStudyAlphaSenseWhatTheResearchAssumed.tsx'));
const CaseStudyYonderBlockedPayment = lazy(() => import('./pages/CaseStudyYonderBlockedPayment.tsx'));
const CaseStudyBlacklaneChauffeurConfirmed = lazy(() => import('./pages/CaseStudyBlacklaneChauffeurConfirmed.tsx'));
const CaseStudyZableRepaymentWarning = lazy(() => import('./pages/CaseStudyZableRepaymentWarning.tsx'));
const CaseStudySothebysWhereYourItemIs = lazy(() => import('./pages/CaseStudySothebysWhereYourItemIs.tsx'));
const CaseStudyFacultyChallengeAnAssumption = lazy(() => import('./pages/CaseStudyFacultyChallengeAnAssumption.tsx'));
const CaseStudySpendeskWhereAFieldCameFrom = lazy(() => import('./pages/CaseStudySpendeskWhereAFieldCameFrom.tsx'));
const CaseStudyHumaansPeopleBehindTheNumber = lazy(() => import('./pages/CaseStudyHumaansPeopleBehindTheNumber.tsx'));
const CaseStudyPalantirWhyTheyCannotOpenIt = lazy(() => import('./pages/CaseStudyPalantirWhyTheyCannotOpenIt.tsx'));
const CaseStudyPetsAtHome = lazy(() => import('./pages/CaseStudyPetsAtHome.tsx'));
const CaseStudyArtboxHQ = lazy(() => import('./pages/CaseStudyArtboxHQ.tsx'));
import './index.css';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
    <ThemeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg)]" />}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/work" element={<Work />} />
          <Route path="/about" element={<About />} />
          <Route path="/work/Hobpay" element={<CaseStudyHobpay />} />
          <Route path="/work/artbox-hq" element={<CaseStudyArtboxHQ />} />
          <Route path="/work/Moolapay" element={<CaseStudyMoolapay />} />
          <Route path="/work/healf" element={<CaseStudyHealf />} />
          <Route path="/work/LeadTrader" element={<CaseStudyLeadTrader />} />
          <Route path="/work/Edusmart" element={<CaseStudyEdusmart />} />
          <Route path="/work/healf-zone-2" element={<CaseStudyHealfZone2 />} />
          <Route path="/work/UrbanNest" element={<CaseStudyUrbanNest />} />
          <Route path="/work/FreshRoute" element={<CaseStudyFreshRoute />} />
          <Route path="/work/Nexora" element={<CaseStudyNexora />} />
          <Route path="/work/spotify-sound-match" element={<CaseStudySpotifySoundMatch />} />
          <Route path="/for/monzo" element={<CaseStudyMonzoLeftToSpend />} />
          <Route path="/for/engine" element={<CaseStudyEngineIdPhoto />} />
          <Route path="/for/metaview" element={<CaseStudyMetaviewSpotCheck />} />
          <Route path="/for/gearset" element={<CaseStudyGearsetAbandonFeature />} />
          <Route path="/for/corgi" element={<CaseStudyCorgiContractCheck />} />
          <Route path="/for/granola" element={<CaseStudyGranolaRecordingStatus />} />
          <Route path="/for/duffel" element={<CaseStudyDuffelAssistantRecord />} />
          <Route path="/for/viber" element={<CaseStudyViberMoneyThatWaits />} />
          <Route path="/for/arva" element={<CaseStudyArvaCheckStates />} />
          <Route path="/for/monument" element={<CaseStudyMonumentHowFarItCanFall />} />
          <Route path="/for/letly" element={<CaseStudyLetlyWhereTheRentIs />} />
          <Route path="/for/fresha" element={<CaseStudyFreshaCheckThisFee />} />
          <Route path="/for/asos" element={<CaseStudyAsosOutfitInYourSize />} />
          <Route path="/for/beam" element={<CaseStudyBeamCheckBeforeYouCopy />} />
          <Route path="/for/spruce" element={<CaseStudySpruceInputsNobodyChecked />} />
          <Route path="/for/alphasense" element={<CaseStudyAlphaSenseWhatTheResearchAssumed />} />
          <Route path="/for/yonder" element={<CaseStudyYonderBlockedPayment />} />
          <Route path="/for/blacklane" element={<CaseStudyBlacklaneChauffeurConfirmed />} />
          <Route path="/for/zable" element={<CaseStudyZableRepaymentWarning />} />
          <Route path="/for/sothebys" element={<CaseStudySothebysWhereYourItemIs />} />
          <Route path="/for/faculty" element={<CaseStudyFacultyChallengeAnAssumption />} />
          <Route path="/for/spendesk" element={<CaseStudySpendeskWhereAFieldCameFrom />} />
          <Route path="/for/humaans" element={<CaseStudyHumaansPeopleBehindTheNumber />} />
          <Route path="/for/palantir" element={<CaseStudyPalantirWhyTheyCannotOpenIt />} />
          <Route path="/for/petsathome" element={<CaseStudyPetsAtHome />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
    </HelmetProvider>
  </StrictMode>,
);
