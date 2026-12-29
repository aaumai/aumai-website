import React from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';
import BasicStart from '../pages/BasicStart';

// The switch OFF (src/data/onboardingPaused.js ONBOARDING_PAUSED = false): every page as it is without the pause.
jest.mock('../data/onboardingPaused', () => ({ ...jest.requireActual('../data/onboardingPaused'), ONBOARDING_PAUSED: false, showsBanner: () => false }));

beforeEach(() => {
  window.scrollTo = jest.fn();
  window.fbq = jest.fn();
  Object.defineProperty(window, 'crypto', { value: { randomUUID: () => 'test-id' }, configurable: true }); // jsdom has none; every browser does
  window.navigator.sendBeacon = jest.fn(() => true);
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
});

test.each(['/', '/pricing', '/basic', '/app'])('%s: no banner, the page starts as before', (path) => {
  window.history.pushState({}, '', path);
  const { container } = render(<App />);
  expect(container.querySelector('.op-bar, .op-shell, .op-button')).toBeNull();
  const first = container.querySelector('.App').firstElementChild;
  expect(first.className).toMatch({ '/': /^header/, '/pricing': /^header/, '/basic': /^header film-header/, '/app': /^ch-home bs ga/ }[path]);
});

test('/basic from the server has no banner', () => {
  expect(renderToString(<BasicStart />)).not.toContain('op-bar');
});

test('/waitlist sends its visitor to the home page', async () => {
  window.history.pushState({}, '', '/waitlist');
  render(<App />);
  await waitFor(() => expect(window.location.pathname).toBe('/'));
  expect(screen.queryByText('Join the Aumy waitlist')).toBeNull();
});
