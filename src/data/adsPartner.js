/**
 * /ads-partner: the page our ad for a Meta ads partner opens (owner, 31 Dec 2026). Words for src/pages/AdsPartnerPage.js
 * and scripts/prerender.js. `module.exports` on purpose: the prerender script is plain Node.
 */
const ADS_PARTNER = {
  path: '/ads-partner',
  title: "Run Meta ads for dental clinics? Let's be partners. | AUM AI",
  description: 'I am Jayesh, founder of AUM AI. I bring the dental clinics. You make and run their ads. You earn a share for every clinic you run.',
  h1: "Run Meta ads for dental clinics? Let's be partners.",
  line: 'I am Jayesh, founder of AUM AI. I bring the dental clinics. You make and run their ads. You earn a share for every clinic you run.',
  blocks: [
    { title: 'What I bring', lines: ['Dental clinics in India that already work with us.', 'Our AI answers every lead on WhatsApp and phone, day and night.', 'You see which leads booked and came.'] },
    { title: 'What you do', lines: ['Plan the ads.', 'Make them: hooks, scripts, videos, pictures.', 'Run them every day and tell the clinic what works.'] },
    { title: 'Who fits', lines: ['You ran Meta ads for dental clinics and can show the numbers.', 'You make the ads yourself.', 'You count booked patients, not cheap leads.'] },
  ],
  notFit: 'Not a fit: you are just starting, or you look for a fixed salary.',
  formTitle: 'Apply in 3 minutes',
  clinics: ['None yet', '1 or 2', '3 to 10', 'More than 10'],
  spend: ['Under ₹50,000', '₹50,000 to ₹2 lakh', '₹2 lakh to ₹10 lakh', 'More than ₹10 lakh'],
  makes: ['Hooks and scripts', 'Video editing', 'Pictures', 'Campaign set-up', 'Landing pages'],
  labels: {
    name: 'Your name',
    whatsapp: 'WhatsApp number',
    email: 'Email',
    city: 'City',
    clinics: 'For how many dental clinics have you run Meta ads?',
    spend: 'How much do your clients spend on Meta ads in a month, all together?',
    makes: 'What do you make yourself?',
    ads: 'Links to 3 ads you made',
    result: 'Your best result for a dental clinic, in numbers',
  },
  hints: { whatsapp: 'India (+91) if you type 10 digits. Outside India, start with + and your country code.', makes: 'Tick all that you do.' },
  problems: {
    name: 'Please type your name.',
    whatsapp: 'Please type your WhatsApp number, for example 98220 41377 or +971 50 123 4567.',
    email: 'Please type your email, for example name@gmail.com.',
    city: 'Please type your city.',
    clinics: 'Please choose one.',
    spend: 'Please choose one.',
    makes: 'Please tick at least one.',
    ads: 'Please paste at least one link to an ad you made (it starts with https://).',
    result: 'Please write your best result in a few words (10 letters or more).',
  },
  send: 'Send my application',
  sending: 'Sending…',
  thanks: (first) => `Thank you, ${first}. I read it and message you on WhatsApp if it fits. Jayesh`,
  failed: 'Your application was not sent. Please press Send again, or write to jayesh.chaudhari@aumai.co.in.',
};

module.exports = { ADS_PARTNER };
