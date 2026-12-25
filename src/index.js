import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
// Loaded after every page stylesheet so it wins; scoped to .site-lux (India site only).
import './styles/lux.css';
import { initVideoFocus } from './utils/videoFocus';

// Every video pauses when scrolled away or the tab is hidden; one plays at a time (owner 2026-10-22).
initVideoFocus();

const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
const el = document.getElementById('root');
// /basic arrives as a finished page (scripts/staticPage.js): take it over as it is, so nothing is drawn twice.
if (el.dataset.static) ReactDOM.hydrateRoot(el, app);
else ReactDOM.createRoot(el).render(app);

