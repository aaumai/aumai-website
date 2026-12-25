/**
 * Every "write to us" form on the site is saved and emailed to us by one service. Three pages still posted to that service's old
 * address, which stopped answering, so their enquiries never arrived (found 25 Dec 2026): no page writes the address itself any more.
 *
 * Returns '' when it is saved, or the words to show when our service refuses the person (the blocked list). Throws when it is not
 * saved for any other reason, and the page then says how to reach us.
 */
export const CONTACT_API = 'https://site-api.aumai.co.in/api/aumai/contact';

export async function sendContact(body) {
  const res = await fetch(CONTACT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (data.success) return '';
  if (data.blocked && data.error) return data.error;
  throw Object.assign(new Error(data.error || 'Failed to send'), { said: data.error }); // `said`: our service's own words, when it gave any
}
