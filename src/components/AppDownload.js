import React from 'react';
// Store links live in src/data/appStores.js so the crawler HTML (scripts/prerender.js) uses the same ones.
import { APP_STORE_URL, PLAY_STORE_URL } from '../data/appStores';
import './AppDownload.css';

/**
 * "Get the Aumy app" — download card for the iOS and Android apps (owner ask,
 * 8 Sept 2026). Two variants:
 *   - "section": the full branded band on the home page (mark, headline,
 *     three things the app does, both store badges, a phone frame).
 *   - "compact": just the two badges, for the footer.
 * The badges are drawn inline (no third-party assets) so they load with the
 * page and match the site's palette.
 */
export { APP_STORE_URL, PLAY_STORE_URL };

const AppleGlyph = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
    <path d="M16.37 12.63c-.03-2.6 2.13-3.86 2.23-3.92-1.22-1.78-3.11-2.02-3.78-2.05-1.61-.16-3.14.95-3.96.95-.82 0-2.08-.93-3.42-.9-1.76.03-3.38 1.02-4.29 2.6-1.83 3.17-.47 7.87 1.31 10.44.87 1.26 1.91 2.67 3.27 2.62 1.31-.05 1.81-.85 3.4-.85 1.59 0 2.03.85 3.42.82 1.41-.03 2.3-1.28 3.16-2.55 1-1.46 1.41-2.88 1.43-2.95-.03-.01-2.74-1.05-2.77-4.21zM13.77 4.96c.72-.87 1.2-2.08 1.07-3.29-1.04.04-2.29.69-3.04 1.56-.67.77-1.25 2-1.09 3.18 1.16.09 2.34-.59 3.06-1.45z" />
  </svg>
);

const PlayGlyph = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M3.6 2.4c-.3.3-.5.8-.5 1.4v16.4c0 .6.2 1.1.5 1.4l.1.1 9.2-9.2v-.2L3.7 2.3l-.1.1z" fill="#2196f3" />
    <path d="M15.9 15.6l-3-3v-.2l3-3.1.1.1 3.6 2.1c1 .6 1 1.5 0 2.1l-3.6 2.1-.1-.1z" fill="#ffc107" />
    <path d="M16 15.5L12.9 12.4 3.6 21.7c.3.4.9.4 1.5.1L16 15.5" fill="#f44336" />
    <path d="M16 9.3L5.1 3.1c-.6-.4-1.2-.3-1.5.1l9.3 9.2L16 9.3z" fill="#4caf50" />
  </svg>
);

// `label` overrides the screen-reader name (e.g. which module the tap starts).
export const StoreBadge = ({ store, label }) => {
  const apple = store === 'ios';
  return (
    <a
      href={apple ? APP_STORE_URL : PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="app-badge"
      aria-label={label || (apple ? 'Download Aumy on the App Store' : 'Get Aumy on Google Play')}
    >
      <span className="app-badge-icon">{apple ? <AppleGlyph /> : <PlayGlyph />}</span>
      <span className="app-badge-text">
        <span className="app-badge-small">{apple ? 'Download on the' : 'GET IT ON'}</span>
        <span className="app-badge-big">{apple ? 'App Store' : 'Google Play'}</span>
      </span>
    </a>
  );
};

// Only the two store badges (the footer). The "Your clinic, in your pocket" section with its feature points and the
// phone mock-up left on 2026-12-03 (owner: no feature lists on the site); in git history.
const AppDownload = () => (
  <div className="app-badges app-badges-compact">
    <StoreBadge store="ios" />
    <StoreBadge store="android" />
  </div>
);

export default AppDownload;
