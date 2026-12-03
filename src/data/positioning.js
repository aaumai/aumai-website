/**
 * "Handcrafted only for dentists" — owner 2026-10-08: "mention Aumy is
 * handcrafted only for dentists and Aumy is trained for dentistry." Owner
 * chose the words "trained for dentistry" (not "speaks dentistry").
 *
 * ONE copy of the words: the About page and the crawler HTML + JSON-LD (scripts/prerender.js) read this file.
 *
 * Honesty rule: never add detail about HOW it is trained — no "our own model",
 * "fine-tuned", dataset sizes.
 *
 * 3 Dec 2026 (owner: no feature lists anywhere on the site, "for that they call us"): the module names, the
 * module-by-module outcome lists and the hero leak list left this file (git history). What is left says WHY dental
 * only, never what the product does screen by screen.
 */

const WHY_DENTAL_ONLY = {
  eyebrow: 'Why only dentists',
  title: 'Handcrafted only for dentists.',
  body:
    'A dental clinic does not run like any other clinic. Treatment runs over several visits, crowns wait on the lab, and patients are due back for recalls. ' +
    'Generic clinic software files all of that away as notes. Aumy is built for how a dental clinic’s day really runs, and Aumy is trained for dentistry.',
};

// JSON-LD (the Aumy product entity) suffix.
const LD_SUFFIX = 'Handcrafted only for dentists and trained for dentistry.';

module.exports = { WHY_DENTAL_ONLY, LD_SUFFIX };
module.exports.default = module.exports;
