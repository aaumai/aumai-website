import React, { lazy } from 'react';
import { matchPath } from 'react-router-dom';
import { CALCULATORS } from './data/calculators';

/**
 * Every page except the home page loads as its own JS file, only when it is opened (site speed, owner 1 Dec 2026:
 * the whole site was one 960 KB bundle, so the home page downloaded and ran every other page's code first).
 *
 * page(load) is React.lazy with one addition: once the file is loaded, the page renders at once, without a
 * Suspense fallback. src/index.js calls preloadRoute(location.pathname) BEFORE the first render, so a visitor who
 * lands on /about sees the whole page appear in one go, exactly as before (no empty middle, no late fade-in).
 * Opening another page from the menu loads that page's file then (a few KB, a moment).
 *
 * Styles are NOT split: src/App.js still imports every page stylesheet up front, in the same order as before, so the
 * cascade (and src/styles/lux.css winning, src/index.js) is unchanged.
 *
 * The paths below only decide which file to fetch early. A path missing here still works: its page loads on render.
 */
function page(load) {
  let mod = null;
  const get = () => load().then((m) => { mod = m; return m; });
  // A loaded module comes back as a thenable that resolves synchronously, so React.lazy never suspends for it.
  const Page = lazy(() => (mod ? { then: (resolve) => resolve(mod) } : get()));
  Page.preload = () => (mod ? Promise.resolve(mod) : get());
  return Page;
}

export const AboutPage = page(() => import('./pages/AboutPage'));
export const ContactPage = page(() => import('./pages/ContactPage'));
export const ShippingPolicy = page(() => import('./pages/ShippingPolicy'));
export const TermsConditions = page(() => import('./pages/TermsConditions'));
export const PrivacyPolicy = page(() => import('./pages/PrivacyPolicy'));
export const DataDeletion = page(() => import('./pages/DataDeletion'));
export const NotFoundPage = page(() => import('./pages/NotFoundPage'));
export const CancellationRefund = page(() => import('./pages/CancellationRefund'));
export const DabbewaalaApp = page(() => import('./pages/DabbewaalaApp'));
export const AumaiAnalytics = page(() => import('./pages/AumaiAnalytics'));
export const AumyRevenueGenerator = page(() => import('./pages/AumyRevenueGenerator'));
export const GrowthAudit = page(() => import('./pages/GrowthAudit'));
export const ApplyPage = page(() => import('./pages/ApplyPage'));
export const ScorecardPage = page(() => import('./pages/ScorecardPage'));
export const ScorecardAdmin = page(() => import('./pages/ScorecardAdmin'));
export const MasterclassPage = page(() => import('./pages/MasterclassPage'));
export const MasterclassAdmin = page(() => import('./pages/MasterclassAdmin'));
export const MasterclassRegister = page(() => import('./pages/MasterclassRegister'));
export const MasterclassInfo = page(() => import('./pages/MasterclassInfo'));
export const ClinicWebsitesPage = page(() => import('./pages/ClinicWebsitesPage'));
// The three service pages share one page file; each one's words load with it (src/data/*.js, like before).
const servicePage = (loadData) => page(() => Promise.all([import('./pages/ServicePage'), loadData()])
  .then(([P, d]) => {
    const ServicePage = P.default;
    const data = d.default;
    return { default: () => <ServicePage data={data} /> };
  }));
export const DentalSeoPage = servicePage(() => import('./data/dentalSeo'));
export const DentalAdsPage = servicePage(() => import('./data/dentalAds'));
export const ManagedFollowUpsPage = servicePage(() => import('./data/managedFollowUps'));
export const ServicesPage = page(() => import('./pages/ServicesPage'));
export const ModulesPage = page(() => import('./pages/ModulesPage'));
export const ModuleDetailPage = page(() => import('./pages/ModuleDetailPage'));
export const AIReceptionistPage = page(() => import('./pages/AIReceptionistPage'));
export const WhatsAppAutomationPage = page(() => import('./pages/WhatsAppAutomationPage'));
export const NabhPage = page(() => import('./pages/NabhPage'));
export const AIDentalSoftwareIndiaPage = page(() => import('./pages/AIDentalSoftwareIndiaPage'));
export const GrowthHub = page(() => import('./pages/GrowthHub'));
export const DemosPage = page(() => import('./pages/DemosPage'));
export const PodcastPage = page(() => import('./pages/PodcastPage'));
export const GrowthArticle = page(() => import('./pages/GrowthArticle'));
export const RunYourClinicHub = page(() => import('./pages/RunYourClinicHub'));
export const RunYourClinicEpisode = page(() => import('./pages/RunYourClinicEpisode'));
export const LeakCalculator = page(() => import('./pages/LeakCalculator'));
export const SwitchPage = page(() => import('./pages/SwitchPage'));
export const MissedCallCalculator = page(() => import('./pages/MissedCallCalculator'));
export const CalculatorPage = page(() => import('./pages/CalculatorPage'));
export const PlatformPartner = page(() => import('./pages/PlatformPartner'));
export const SocialMessaging = page(() => import('./pages/SocialMessaging'));
export const Compliance = page(() => import('./pages/Compliance'));
export const HomeUS = page(() => import('./pages/HomeUS'));
export const BusinessManagerUS = page(() => import('./pages/BusinessManagerUS'));

// Same paths as src/App.js. The home page ('/') is in the main file and needs nothing here.
const INDIA = [
  ['/dabbewaala', DabbewaalaApp], ['/aumaianalytics', AumaiAnalytics], ['/scorecard-admin', ScorecardAdmin],
  ['/masterclass-admin', MasterclassAdmin],
  ['/services', ServicesPage], ['/about', AboutPage], ['/contact', ContactPage],
  ['/revenue-generator', AumyRevenueGenerator], ['/growth-audit', GrowthAudit], ['/apply', ApplyPage],
  ['/4c-scorecard', ScorecardPage], ['/masterclass', MasterclassInfo], ['/masterclass/sign-in', MasterclassPage],
  ['/masterclass/my', MasterclassPage], ['/masterclass/register', MasterclassRegister],
  ['/clinic-websites', ClinicWebsitesPage], ['/dental-seo', DentalSeoPage], ['/dental-ads', DentalAdsPage],
  ['/managed-follow-ups', ManagedFollowUpsPage], ['/modules', ModulesPage], ['/modules/:slug', ModuleDetailPage],
  ['/ai-receptionist', AIReceptionistPage], ['/whatsapp-automation-for-clinics', WhatsAppAutomationPage],
  ['/nabh-dental-clinic-software', NabhPage], ['/ai-dental-software-india', AIDentalSoftwareIndiaPage],
  ['/growth', GrowthHub], ['/demos', DemosPage], ['/podcast', PodcastPage], ['/growth/:slug', GrowthArticle],
  ['/run-your-clinic', RunYourClinicHub], ['/run-your-clinic/:slug', RunYourClinicEpisode],
  ['/leak-calculator', LeakCalculator], ['/switch', SwitchPage], ['/missed-call-calculator', MissedCallCalculator],
  ...CALCULATORS.map((c) => [`/${c.slug}`, CalculatorPage]),
  ['/platform-partner', PlatformPartner], ['/facebook-instagram', SocialMessaging], ['/compliance', Compliance],
  ['/shipping', ShippingPolicy], ['/terms', TermsConditions], ['/refund', CancellationRefund],
  ['/privacy', PrivacyPolicy], ['/data-deletion', DataDeletion], ['/delete-account', DataDeletion],
];
const US = [
  ['/privacy', PrivacyPolicy], ['/terms', TermsConditions], ['/data-deletion', DataDeletion],
  ['/business-manager', BusinessManagerUS], ['/leak-calculator', LeakCalculator],
];

/** Starts loading the page file for this address; resolves when it is ready (never rejects). */
export function preloadRoute(pathname, isUs = false) {
  const hit = (isUs ? US : INDIA).find(([path]) => matchPath({ path, end: true }, pathname));
  let Page = hit ? hit[1] : null;
  if (!Page && isUs) Page = HomeUS;
  // An unknown address shows the "not found" page; '/' is the home page, already in the main file.
  if (!Page && pathname !== '/' && pathname !== '') Page = NotFoundPage;
  return Page ? Page.preload().then(() => undefined, () => undefined) : Promise.resolve();
}
