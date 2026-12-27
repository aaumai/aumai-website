/**
 * The first moments of the opt-in before the film on /basic, before the page's code is here (owner, 27 Dec 2026).
 * GATE_JS goes first in the page's <head> (scripts/prerender.js). Two jobs:
 *
 *   1. Somebody who opted in before in this browser, or who opened the link from our WhatsApp message (?r=), gets the film
 *      straight away: the class "bs-seen" on <html> hides the form before the first paint, so nothing on the page jumps.
 *   2. What is typed in the form goes to us and to nobody else. Our website tag and Meta's pixel both read the fields of
 *      any form around a tapped button (they listen on `document`); a listener on `window` comes before theirs and stops
 *      the tap there. src/components/BasicFilmOptin.js does the same once it runs, and picks up a tap that came earlier.
 *
 * `module.exports` on purpose: the prerender script is plain Node.
 */
/** localStorage: { ref, at } once our server has saved the opt-in. Never the name or the number. */
const SEEN_KEY = 'aumy_basic_film';
/** A personal reference; the "." after the link in the message may come along in some apps. */
const REF_IN_LINK = '^[A-Za-z0-9_-]{16,32}\\.?$';

const GATE_JS = `(function(){try{var r=new URLSearchParams(location.search).get('r'),s=null;try{s=localStorage.getItem('${SEEN_KEY}')}catch(e){}`
  + `if(s||(r&&new RegExp('${REF_IN_LINK.replace(/\\/g, '\\\\')}').test(r)))document.documentElement.className+=' bs-seen'}catch(e){}`
  + `var g=function(e){var t=e.target,f=t&&t.closest&&t.closest('.bs-optin');if(!f||window.bsFilmGate==='on')return;e.stopImmediatePropagation();`
  + `if(e.type==='submit'||t.closest('button')){e.preventDefault();window.bsFilmGate='tapped'}};`
  + `addEventListener('click',g,true);addEventListener('submit',g,true)})()`;

module.exports = { SEEN_KEY, REF_IN_LINK, GATE_JS };
