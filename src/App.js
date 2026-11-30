import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// Every page stylesheet, up front and in the same order as when the site was one bundle (site speed, 1 Dec 2026).
// The pages load on demand (src/lazyPages.js) but their CSS stays in the main stylesheet: the cascade is unchanged.
import './components/Header.css';
import './components/AppDownload.css';
import './components/Footer.css';
import './components/ClinicsServed.css';
import './pages/HomeClinic.css';
import './pages/HomeOneProduct.css';
import './pages/HomeOutcomes.css';
import './components/Contact.css';
import './pages/Page.css';
import './pages/DabbewaalaApp.css';
import './pages/ScorecardPage.css';
import './pages/MasterclassPage.css';
import './pages/MasterclassInfo.css';
import './pages/ClinicWebsitesPage.css';
import './pages/ServicePage.css';
import './pages/ServicesPage.css';
import './components/StartInApp.css';
import './pages/ModulesPage.css';
import './pages/GrowthHub.css';
import './pages/DemosPage.css';
import './pages/RunYourClinic.css';
import './pages/SwitchPage.css';
import './pages/AumyProduct.css';
import './pages/AumyRevenueGenerator.css';
import './components/DemoPlaylist.css';
import './pages/HomeUS.css';
import './pages/BusinessManagerUS.css';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import VIS from './data/visibility';
import { CALCULATORS } from './data/calculators';
import Analytics from './components/Analytics';
// Every page but the home page is its own file, loaded when opened (src/lazyPages.js).
import {
  AboutPage, ContactPage, ShippingPolicy, TermsConditions, PrivacyPolicy, DataDeletion, NotFoundPage,
  CancellationRefund, DabbewaalaApp, AumaiAnalytics, AumyRevenueGenerator, GrowthAudit, ApplyPage,
  ScorecardPage, ScorecardAdmin, MasterclassPage, MasterclassAdmin, MasterclassRegister, MasterclassInfo,
  ClinicWebsitesPage, DentalSeoPage, DentalAdsPage, ManagedFollowUpsPage, ServicesPage, ModulesPage,
  ModuleDetailPage, AIReceptionistPage, WhatsAppAutomationPage, NabhPage, AIDentalSoftwareIndiaPage, GrowthHub,
  DemosPage, PodcastPage, GrowthArticle, RunYourClinicHub, RunYourClinicEpisode, LeakCalculator, SwitchPage,
  MissedCallCalculator, CalculatorPage, PlatformPartner, SocialMessaging, Compliance, HomeUS,
  BusinessManagerUS,
} from './lazyPages';
import './App.css';
import LuxReveal from './components/LuxReveal';

// US-market build (aumyai.com): react-scripts build with REACT_APP_MARKET=us.
// Serves the standalone US landing page for every route except legal pages.
// The India build (aumai.co.in) is completely unaffected.
const IS_US = process.env.REACT_APP_MARKET === 'us';

function App() {
  if (IS_US) {
    return (
      <Router>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/privacy" element={<div className="App"><PrivacyPolicy /></div>} />
          <Route path="/terms" element={<div className="App"><TermsConditions /></div>} />
          <Route path="/data-deletion" element={<div className="App"><DataDeletion /></div>} />
          <Route path="/business-manager" element={<BusinessManagerUS />} />
          {/* The leak check is a standalone, linkable, indexable page in both
              markets — it is what ads and social posts point at. LeakCalculator
              reads REACT_APP_MARKET and renders USD here. */}
          <Route path="/leak-calculator" element={<LeakCalculator />} />
          <Route path="*" element={<HomeUS />} />
        </Routes>
        </Suspense>
      </Router>
    );
  }
  return (
    <Router>
      <Suspense fallback={null}>
      <Routes>
        {/* Standalone pages without header/footer */}
        <Route path="/dabbewaala" element={<DabbewaalaApp />} />
        <Route path="/aumaianalytics" element={<AumaiAnalytics />} />
        <Route path="/scorecard-admin" element={<ScorecardAdmin />} />
        <Route path="/masterclass-admin" element={<MasterclassAdmin />} />

        {/* Main site with header/footer */}
        <Route
          path="*"
          element={
            <div className="App site-lux">
              <LuxReveal />
              <Analytics />
              <Header />
              {/* While another page's file loads (a click in the menu): keep the footer below the fold. */}
              <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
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
                {/* Legacy health-system-OS Aumy page (pages/AumyProduct.js stays
                    in code) — its story conflicts with the dental positioning,
                    so the URL lands on the dental product page instead. */}
                <Route path="/aumy" element={<Navigate to="/revenue-generator" replace />} />
                <Route path="/revenue-generator" element={<AumyRevenueGenerator />} />
                <Route path="/growth-audit" element={<GrowthAudit />} />
                {/* Calls with Jayesh are by application (owner 2026-11-22). */}
                <Route path="/apply" element={<ApplyPage />} />
                <Route path="/4c-scorecard" element={<ScorecardPage />} />
                {/* The Full Chair Method (owner 2026-10-19): /masterclass is the public information
                    page; the members area (private, noindex) is /masterclass/sign-in and /masterclass/my. */}
                <Route path="/masterclass" element={<MasterclassInfo />} />
                <Route path="/masterclass/sign-in" element={<MasterclassPage />} />
                <Route path="/masterclass/my" element={<MasterclassPage />} />
                <Route path="/masterclass/register" element={<MasterclassRegister />} />
                {/* Clinic websites built for search (owner 2026-10-19). Words: src/data/clinicWebsites.js
                    (shared with scripts/prerender.js). /websites is the short address. */}
                <Route path="/clinic-websites" element={<ClinicWebsitesPage />} />
                <Route path="/websites" element={<Navigate to="/clinic-websites" replace />} />
                {/* Services (owner 2026-10-23): Dental SEO and Dental ads, under "Product & services".
                    Words: src/data/dentalSeo.js and src/data/dentalAds.js (shared with scripts/prerender.js). */}
                <Route path="/dental-seo" element={<DentalSeoPage />} />
                {/* /dental-ads hidden for now (owner 2026-11-06, src/data/visibility.js): lands on /services. */}
                <Route path="/dental-ads" element={VIS.HIDE_DENTAL_ADS_PAGE ? <Navigate to="/services" replace /> : <DentalAdsPage />} />
                <Route path="/managed-follow-ups" element={<ManagedFollowUpsPage />} />
                {/* No pricing on the website (owner 2026-11-02). The old URL lands on the free clinic audit,
                    the site's one lead route; crawlers get a canonical + refresh page (scripts/prerender.js),
                    and nginx should 301 it (see the PR). */}
                <Route path="/pricing" element={<Navigate to="/growth-audit" replace />} />
                {/* Buy one module or the whole connected system (owner 2026-10-08).
                    Words: src/data/modules.js (shared with scripts/prerender.js). */}
                <Route path="/modules" element={<ModulesPage />} />
                <Route path="/modules/:slug" element={<ModuleDetailPage />} />
                <Route path="/ai-receptionist" element={<AIReceptionistPage />} />
                <Route path="/whatsapp-automation-for-clinics" element={<WhatsAppAutomationPage />} />
                <Route path="/nabh-dental-clinic-software" element={<NabhPage />} />
                {/* The two search themes the site targets (owner 2026-09-18):
                    AI-powered dental clinic operations, and the AI-powered
                    patient journey & engagement. Crawler copy: scripts/prerender.js. */}
                <Route path="/ai-dental-clinic-operations" element={<Navigate to="/modules/dental-patient-follow-up" replace />} />
                <Route path="/ai-patient-engagement" element={<Navigate to="/modules/dental-patient-follow-up" replace />} />
                <Route path="/ai-dental-software-india" element={<AIDentalSoftwareIndiaPage />} />
                <Route path="/growth" element={<GrowthHub />} />
                <Route path="/demos" element={<DemosPage />} />
                <Route path="/podcast" element={<PodcastPage />} />
                <Route path="/growth/:slug" element={<GrowthArticle />} />
                {/* How to Run Your Clinic video series (owner 2026-10-13). Words: src/data/runYourClinic.js
                    (shared with scripts/prerender.js). */}
                <Route path="/run-your-clinic" element={<RunYourClinicHub />} />
                <Route path="/run-your-clinic/:slug" element={<RunYourClinicEpisode />} />
                <Route path="/leak-calculator" element={<LeakCalculator />} />
                <Route path="/switch" element={<SwitchPage />} />
                <Route path="/missed-call-calculator" element={<MissedCallCalculator />} />
                {CALCULATORS.map((c) => (
                  <Route key={c.slug} path={`/${c.slug}`} element={<CalculatorPage config={c} />} />
                ))}
                <Route path="/platform-partner" element={<PlatformPartner />} />
                <Route path="/engineering-partner" element={<Navigate to="/" replace />} />
                <Route path="/facebook-instagram" element={<SocialMessaging />} />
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
              </Suspense>
              <Footer />
            </div>
          }
        />
      </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
