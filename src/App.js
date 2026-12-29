import ToCall from './components/ToCall';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { WaitlistProvider, WaitlistFooterLine } from './components/SpecialtyWaitlist';
import { PausedBannerOver } from './components/OnboardingPaused';
import { ONBOARDING_PAUSED } from './data/onboardingPaused';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ShippingPolicy from './pages/ShippingPolicy';
import TermsConditions from './pages/TermsConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import DataDeletion from './pages/DataDeletion';
import NotFoundPage from './pages/NotFoundPage';
import CancellationRefund from './pages/CancellationRefund';
import DabbewaalaApp from './pages/DabbewaalaApp';
import AumaiAnalytics from './pages/AumaiAnalytics';
// Feature-only pages became outcome pages (owner 2026-12-03: no feature lists on the site): src/pages/OutcomePage.js.
import OutcomePage from './pages/OutcomePage';
import GrowthAudit from './pages/GrowthAudit';
import ScorecardPage from './pages/ScorecardPage';
import ScorecardAdmin from './pages/ScorecardAdmin';
import MasterclassPage from './pages/MasterclassPage';
import MasterclassAdmin from './pages/MasterclassAdmin';
import ClinicWebsitesPage from './pages/ClinicWebsitesPage';
import ServicePage from './pages/ServicePage';
import ServicesPage from './pages/ServicesPage';
import PricingPage from './pages/PricingPage';
import BasicStart from './pages/BasicStart';
import GetApp from './pages/GetApp';
import WaitlistPage from './pages/WaitlistPage';
import DENTAL_SEO from './data/dentalSeo';
import DENTAL_ADS from './data/dentalAds';
import VIS from './data/visibility';
import GrowthHub from './pages/GrowthHub';
import PodcastPage from './pages/PodcastPage';
import GrowthArticle from './pages/GrowthArticle';
import RunYourClinicHub from './pages/RunYourClinicHub';
import RunYourClinicEpisode from './pages/RunYourClinicEpisode';
import LeakCalculator from './pages/LeakCalculator';
import MissedCallCalculator from './pages/MissedCallCalculator';
import CalculatorPage from './pages/CalculatorPage';
import { CALCULATORS } from './data/calculators';
import Compliance from './pages/Compliance';
import Analytics from './components/Analytics';
import './App.css';
import LuxReveal from './components/LuxReveal';

// US-market build (aumyai.com): react-scripts build with REACT_APP_MARKET=us.
// Serves the standalone US landing page for every route except legal pages.
// The India build (aumai.co.in) is completely unaffected.
const IS_US = process.env.REACT_APP_MARKET === 'us';

// aumyai.com (US) keeps only its legal pages since 2026-12-03 (owner); every other address goes to aumai.co.in.
function ToIndiaHome() {
  React.useEffect(() => { window.location.replace('https://aumai.co.in/'); }, []);
  return null;
}

function App() {
  if (IS_US) {
    return (
      <Router>
        <Routes>
          <Route path="/privacy" element={<div className="App"><PrivacyPolicy /></div>} />
          <Route path="/terms" element={<div className="App"><TermsConditions /></div>} />
          <Route path="/data-deletion" element={<div className="App"><DataDeletion /></div>} />
          <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
          {/* The US pages (home, /business-manager, /leak-calculator) were taken down on 2026-12-03 (owner): only the
              legal pages stay (the US SMS registration points at /terms and /privacy-policy). Everything else goes to
              aumai.co.in (nginx 301s on the box; this is the fallback). */}
          <Route path="*" element={<ToIndiaHome />} />
        </Routes>
      </Router>
    );
  }
  return (
    <Router>
      <Routes>
        {/* Standalone pages without header/footer */}
        <Route path="/dabbewaala" element={<DabbewaalaApp />} />
        <Route path="/aumaianalytics" element={<AumaiAnalytics />} />
        <Route path="/scorecard-admin" element={<ScorecardAdmin />} />
        <Route path="/masterclass-admin" element={<MasterclassAdmin />} />
        {/* The website form a Meta ad sends clinic owners to (owner, 5 Dec 2026): its own page, no menu, ad traffic only. */}
        <Route path="/start" element={<ToCall />} />

        {/* Aumy Basic for one and two chair clinics (owner, 24 Dec 2026): the page the small-clinic ads open. No menu, one
            button. Words and switches: src/data/basicStart.js. */}
        <Route path="/basic" element={<div className="App site-lux bs-page"><Analytics /><BasicStart /></div>} />

        {/* One short link for the app (owner, 25 Dec 2026): phones go straight to their store (script in the page's head,
            scripts/prerender.js); a computer sees both buttons and a scan code. */}
        <Route path="/app" element={<div className="App site-lux bs-page"><Analytics /><GetApp /></div>} />

        {/* Main site with header/footer */}
        <Route
          path="*"
          element={
            <div className="App site-lux">
              {/* Skin and Hair Clinics waitlist (owner 2026-12-01): the line above the footer opens one small form. */}
              <WaitlistProvider>
              <LuxReveal />
              <Analytics />
              {/* "New onboardings are paused" (owner, 29 Dec 2026; switched off): src/data/onboardingPaused.js. */}
              <PausedBannerOver><Header /></PausedBannerOver>
              <Routes>
                <Route path="/" element={<Home />} />
                {/* The old US healthcare-IT engineering pages (projects, case studies,
                    engineering partner) were taken down (owner 2026-09-26: a dentist should
                    never read Aumy as an outsourcing firm). Their URLs land on the home page.
                    /services is now the dental services page (owner 2026-11-05): dental ads,
                    dental websites and dental SEO. */}
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/waitlist" element={ONBOARDING_PAUSED ? <WaitlistPage /> : <Navigate to="/" replace />} />
                {/* Legacy health-system-OS Aumy page (pages/AumyProduct.js stays
                    in code) — its story conflicts with the dental positioning,
                    so the URL lands on the dental product page instead. */}
                <Route path="/aumy" element={<Navigate to="/" replace />} />
                {/* Forwarded to home (owner 23 Dec 2026): "aumy" searches landed here instead of the home page. */}
                <Route path="/revenue-generator" element={<Navigate to="/" replace />} />
                <Route path="/growth-audit" element={<GrowthAudit />} />
                {/* Calls with Jayesh are by application (owner 2026-11-22). */}
                <Route path="/apply" element={<ToCall />} />
                <Route path="/4c-scorecard" element={<ScorecardPage />} />
                {/* The masterclass is taken down (owner 2026-12-03): /masterclass and /masterclass/register go to the home
                    page (nginx 301 on the box; Navigate here). Members keep the sign-in and their kit (paid lifetime access). */}
                <Route path="/masterclass" element={<Navigate to="/" replace />} />
                <Route path="/masterclass/sign-in" element={<MasterclassPage />} />
                <Route path="/masterclass/my" element={<MasterclassPage />} />
                <Route path="/masterclass/register" element={<Navigate to="/" replace />} />
                {/* Clinic websites built for search (owner 2026-10-19). Words: src/data/clinicWebsites.js
                    (shared with scripts/prerender.js). /websites is the short address. */}
                <Route path="/clinic-websites" element={<ClinicWebsitesPage />} />
                <Route path="/websites" element={<Navigate to="/clinic-websites" replace />} />
                {/* Services (owner 2026-10-23): Dental SEO and Dental ads, under "Product & services".
                    Words: src/data/dentalSeo.js and src/data/dentalAds.js (shared with scripts/prerender.js). */}
                <Route path="/dental-seo" element={<ServicePage data={DENTAL_SEO} />} />
                {/* /dental-ads hidden for now (owner 2026-11-06, src/data/visibility.js): lands on /services. */}
                <Route path="/dental-ads" element={VIS.HIDE_DENTAL_ADS_PAGE ? <Navigate to="/services" replace /> : <ServicePage data={DENTAL_ADS} />} />
                <Route path="/managed-follow-ups" element={<OutcomePage />} />
                {/* Public plans (owner 2026-12-24: "we should be transparent"; replaces "no pricing on website at all").
                    Words and numbers: src/data/pricing.js (shared with scripts/prerender.js and scripts/seo-files.js).
                    The server's old 301 of /pricing must be removed with this deploy. */}
                <Route path="/pricing" element={<PricingPage />} />
                {/* Buy one module or the whole connected system (owner 2026-10-08).
                    Since 2026-12-03 these are outcome pages: src/data/outcomePages.js (shared with scripts/prerender.js). */}
                <Route path="/modules" element={<OutcomePage />} />
                <Route path="/modules/:slug" element={<OutcomePage />} />
                <Route path="/ai-receptionist" element={<OutcomePage />} />
                <Route path="/whatsapp-automation-for-clinics" element={<OutcomePage />} />
                <Route path="/nabh-dental-clinic-software" element={<OutcomePage />} />
                {/* The two search themes the site targets (owner 2026-09-18):
                    AI-powered dental clinic operations, and the AI-powered
                    patient journey & engagement. Crawler copy: scripts/prerender.js. */}
                <Route path="/ai-dental-clinic-operations" element={<Navigate to="/modules/dental-patient-follow-up" replace />} />
                <Route path="/ai-patient-engagement" element={<Navigate to="/modules/dental-patient-follow-up" replace />} />
                <Route path="/ai-dental-software-india" element={<OutcomePage />} />
                <Route path="/growth" element={<GrowthHub />} />
                {/* /demos, /platform-partner and /facebook-instagram taken down 2026-12-03 (owner): nginx 301 to home. */}
                <Route path="/demos" element={<Navigate to="/" replace />} />
                <Route path="/podcast" element={<PodcastPage />} />
                <Route path="/growth/:slug" element={<GrowthArticle />} />
                {/* How to Run Your Clinic video series (owner 2026-10-13). Words: src/data/runYourClinic.js
                    (shared with scripts/prerender.js). */}
                <Route path="/run-your-clinic" element={<RunYourClinicHub />} />
                <Route path="/run-your-clinic/:slug" element={<RunYourClinicEpisode />} />
                <Route path="/leak-calculator" element={<LeakCalculator />} />
                <Route path="/switch" element={<OutcomePage />} />
                <Route path="/missed-call-calculator" element={<MissedCallCalculator />} />
                {CALCULATORS.map((c) => (
                  <Route key={c.slug} path={`/${c.slug}`} element={<CalculatorPage config={c} />} />
                ))}
                <Route path="/platform-partner" element={<Navigate to="/" replace />} />
                <Route path="/engineering-partner" element={<Navigate to="/" replace />} />
                <Route path="/facebook-instagram" element={<Navigate to="/" replace />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/projects" element={<Navigate to="/" replace />} />
                <Route path="/case-studies" element={<Navigate to="/" replace />} />
                <Route path="/case-studies/:slug" element={<Navigate to="/" replace />} />
                {/* Insights library removed 2026-08-15 (dental-only focus).
                    Old URLs — some indexed/bookmarked — land on the Growth Hub. */}
                <Route path="/insights" element={<Navigate to="/growth" replace />} />
                <Route path="/insights/:slug" element={<Navigate to="/growth" replace />} />
                <Route path="/shipping" element={<ShippingPolicy />} />
                <Route path="/terms" element={<TermsConditions />} />
                <Route path="/refund" element={<CancellationRefund />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/data-deletion" element={<DataDeletion />} />
                <Route path="/delete-account" element={<DataDeletion />} />
                {/* Unknown URL: a real "not found" page, never the home page (13 Nov 2026; nginx also returns 404). */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
              <WaitlistFooterLine />
              <Footer />
              </WaitlistProvider>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
