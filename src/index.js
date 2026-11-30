import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
// Loaded after every page stylesheet so it wins; scoped to .site-lux (India site only).
import './styles/lux.css';
import { initVideoFocus } from './utils/videoFocus';
import { preloadRoute } from './lazyPages';

// Every video pauses when scrolled away or the tab is hidden; one plays at a time (owner 2026-10-22).
initVideoFocus();

// Pages other than home are their own files (src/lazyPages.js). Fetch this address's page first, then render once:
// the prerendered HTML stays on screen meanwhile, and the page appears whole, as it did before the split.
preloadRoute(window.location.pathname, process.env.REACT_APP_MARKET === 'us').then(() => {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});

