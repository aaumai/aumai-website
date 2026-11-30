/**
 * Is this address one of the masterclass pages? Its own small file (site speed, 1 Dec 2026) so the footer, which is on
 * every page, no longer pulls the whole masterclass text (src/data/masterclass.js re-exports it) into the main file.
 * CommonJS like masterclass.js, so scripts/prerender.js can read it too.
 */
const isMasterclassPath = (p) => p === '/masterclass' || String(p || '').startsWith('/masterclass/');

module.exports = { isMasterclassPath };
module.exports.default = module.exports;
