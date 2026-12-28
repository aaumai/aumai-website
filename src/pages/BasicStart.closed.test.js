import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicStart from './BasicStart';

// Sign-up closed (the owner's SIGNUP_OPEN switch): the page must still not be a dead end. The button goes to the short
// form on the page, which takes a place, as it did before 26 Dec 2026.
jest.mock('../data/basicStart', () => ({ ...jest.requireActual('../data/basicStart'), SIGNUP_OPEN: false }));
jest.mock('../components/BasicOffer', () => ({ useBasicOffer: () => ({ price: 'on', free: { days: 30, start_within_days: 7, approval_minor: 100, sign_up_by: '2027-01-31' } }) })); // the other two states: BasicStart.offer.test.js

beforeEach(() => {
  window.fbq = jest.fn();
  window.scrollTo = jest.fn();
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) }));
});

// The only form on the page: the one before the film is off (BASIC_FILM_OPTIN). When it is on, it comes first with the same two labels.
const inPlaceForm = (label) => screen.getAllByLabelText(label).slice(-1)[0];

test('closed: every main button goes to the form on the page, never to a store or the sign-up', () => {
  render(<BasicStart />);
  const all = screen.getAllByRole('link', { name: 'Take my place' });
  expect(all).toHaveLength(5); // the page's four and the menu's
  all.forEach((a) => expect(a).toHaveAttribute('href', '#place'));
  expect(inPlaceForm('WhatsApp number')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Take my place' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Take your place' })).toBeInTheDocument();
  expect(screen.queryByText(/Download Aumy on/)).toBeNull();
  expect(screen.queryByText('Need help setting up? Message us on WhatsApp')).toBeNull();
  fireEvent.click(all[0]);
  expect(window.fbq).not.toHaveBeenCalled();
});

test('closed: the form saves a place and sends BasicSignup, not the events of the old open form', async () => {
  render(<BasicStart />);
  fireEvent.change(inPlaceForm('Your name'), { target: { value: 'Dr Asha' } });
  fireEvent.change(screen.getByLabelText('Clinic name and city'), { target: { value: 'Asha Dental, Pune' } });
  fireEvent.click(screen.getByLabelText('1 chair'));
  fireEvent.click(screen.getByLabelText('No, I can start right away'));
  fireEvent.change(inPlaceForm('WhatsApp number'), { target: { value: '98220 41377' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'asha@example.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Take my place' }));

  expect(await screen.findByRole('heading', { name: 'Your place is saved.' })).toBeInTheDocument();
  const contact = global.fetch.mock.calls.find(([url]) => String(url).includes('/api/aumai/contact'));
  expect(JSON.parse(contact[1].body).message).toContain('WhatsApp: +919822041377');
  const events = window.fbq.mock.calls.map((c) => c[1]);
  expect(events).toEqual(['BasicSignup']);
});
