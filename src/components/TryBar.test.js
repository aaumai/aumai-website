import { render, screen } from '@testing-library/react';
import TryBar from './TryBar';
import { TRY } from '../data/tryAumy';

// Owner, 31 Dec 2026: "right at the top … a whatsapp and call button link next to it so users can easily just one tap and try it".
test('one tap each: WhatsApp with a patient\'s first message typed, and the call', () => {
  render(<TryBar />);
  const wa = screen.getByRole('link', { name: 'WhatsApp 90223 12554' });
  expect(wa.getAttribute('href')).toBe('https://wa.me/919022312554?text=Hi%2C%20I%20have%20a%20toothache.%20Can%20I%20get%20an%20appointment%3F');
  expect(screen.getByRole('link', { name: 'Call 022 6423 0581' }).getAttribute('href')).toBe('tel:+912264230581');
  expect(screen.getByText('Talk to our AI receptionist')).toBeTruthy();
});

test('no price, no "free", no clinic count in its words', () => {
  expect(JSON.stringify(TRY)).not.toMatch(/₹|free|clinics/i);
});
