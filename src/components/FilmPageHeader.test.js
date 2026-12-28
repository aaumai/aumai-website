import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import FilmPageHeader from './FilmPageHeader';
import Header from './Header';

// The film pages have the site's own menu (owner, 28 Dec 2026), with the page's own button.

const linksOf = (nav) => within(nav).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')]);

test('the same links and Log in as the site, in the same order; only the button differs', () => {
  const site = render(<MemoryRouter><Header /></MemoryRouter>);
  const theirs = linksOf(screen.getByRole('navigation', { name: 'Main' }));
  site.unmount();
  render(<FilmPageHeader cta={{ label: 'Download Aumy', href: 'https://store/x' }} />);
  const ours = linksOf(screen.getByRole('navigation', { name: 'Main' }));
  expect(ours.slice(0, -1)).toEqual(theirs.slice(0, -1));
  expect(ours.slice(0, -1).map(([t]) => t)).toEqual(['Pricing', 'Services', 'Contact', 'Log in']);
  expect(ours[ours.length - 1]).toEqual(['Download Aumy', 'https://store/x']);
  expect(screen.getByRole('link', { name: 'Aumy by AUM AI — home' })).toHaveAttribute('href', '/');
});

test('the phone menu opens and closes, holds the page still while open, and Escape closes it', () => {
  render(<FilmPageHeader cta={{ label: 'Go', href: '#go' }} />);
  const toggle = screen.getByRole('button', { name: 'Toggle navigation menu' });
  const nav = screen.getByRole('navigation', { name: 'Main' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(nav.className).toContain('nav-open');
  expect(document.body.style.overflow).toBe('hidden');
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(nav.className).not.toContain('nav-open');
  expect(document.body.style.overflow).toBe('');
});

test('the button tells the page and closes the menu', () => {
  const onClick = jest.fn((e) => e.preventDefault());
  render(<FilmPageHeader cta={{ label: 'Go', href: '#go', onClick }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Toggle navigation menu' }));
  fireEvent.click(screen.getByRole('link', { name: 'Go' }));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('navigation', { name: 'Main' }).className).not.toContain('nav-open');
});
