import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

// Owner, 29 Dec 2026: "remove the skin and hair clinics banner". The quiet line above the footer and its form stay.

beforeEach(() => {
  window.scrollTo = jest.fn();
  window.fbq = jest.fn();
  Object.defineProperty(window, 'crypto', { value: { randomUUID: () => 'test-id' }, configurable: true }); // jsdom has none; every browser does
  window.navigator.sendBeacon = jest.fn(() => true);
  global.fetch = jest.fn((url) => (String(url).endsWith('/api/aumai/waitlist')
    ? Promise.resolve({ ok: true, json: async () => ({ success: true }) })
    : Promise.reject(new Error('offline'))));
});
const at = (path) => { window.history.pushState({}, '', path); return render(<App />); };

test.each(['/', '/pricing', '/services', '/contact', '/basic', '/app'])('%s: no Skin and Hair banner', (path) => {
  const { container } = at(path);
  expect(container.textContent).not.toContain('Aumy is coming to Skin and Hair Clinics');
  expect(container.querySelector('.wl-banner, .header-notices')).toBeNull();
  expect(document.documentElement.style.getPropertyValue('--notice-h')).toBe('');
});

test('the line above the footer still opens the form, and the form still sends and says thank you', async () => {
  const { container } = at('/');
  const line = container.querySelector('.wl-line');
  expect(line).toHaveTextContent('Run a Skin and Hair Clinic? Aumy is coming to you. Join the waitlist.');
  fireEvent.click(within(line).getByRole('button', { name: 'Join the waitlist' }));
  const box = screen.getByRole('dialog', { name: 'Skin and Hair Clinics waitlist' });
  fireEvent.change(within(box).getByRole('textbox', { name: 'Your name' }), { target: { value: 'Dr Test' } });
  fireEvent.change(within(box).getByRole('combobox', { name: 'Clinic type' }), { target: { value: 'skin' } });
  fireEvent.submit(box.querySelector('form'));
  expect(await within(box).findByRole('status')).toHaveTextContent("Thanks, we'll tell you when Aumy opens for Skin and Hair Clinics.");
  const [, sent] = global.fetch.mock.calls.find(([u]) => String(u).endsWith('/api/aumai/waitlist'));
  expect(JSON.parse(sent.body)).toMatchObject({ name: 'Dr Test', clinic_type: 'skin', page: '/' });
});
