/**
 * The finished page, inside the first file the phone gets (owner, 25 Dec 2026: "I see a lot of bounces like 0 seconds").
 * Before this, /basic waited for the whole site's stylesheet and two Google font lists before showing anything, then showed the
 * plain text meant for search engines, and only after all the code had arrived the real page (about 7 seconds on a phone).
 *
 * renderStatic() draws the page's own React component to HTML at build time, and usedCss() keeps only the site's styles that
 * page uses, so both can sit in the HTML. src/index.js then takes the page over without redrawing it (hydrateRoot).
 */
const fs = require('fs');
const path = require('path');
const Module = require('module');
const babel = require('@babel/core');
const postcss = require('postcss');
const parseSelector = require('postcss-selector-parser');

const SRC = path.join(__dirname, '..', 'src') + path.sep;

/** Loads src/ files (JSX, import, CSS imports) in Node while fn runs, then puts Node back as it was. */
function withSrc(fn) {
  const js = Module._extensions['.js'];
  Module._extensions['.css'] = () => {};
  Module._extensions['.js'] = (m, file) => {
    if (!file.startsWith(SRC)) { js(m, file); return; }
    const { code } = babel.transformSync(fs.readFileSync(file, 'utf8'), {
      filename: file, babelrc: false, configFile: false,
      presets: [[require.resolve('@babel/preset-env'), { targets: { node: 'current' } }], [require.resolve('@babel/preset-react'), { runtime: 'automatic' }]],
    });
    m._compile(code, file);
  };
  try { return fn(); } finally { Module._extensions['.js'] = js; delete Module._extensions['.css']; }
}

/** The page exactly as the app's route draws it: <div class="App site-lux ..."> around the page component. */
function renderStatic(file, wrapClass) {
  return withSrc(() => {
    const React = require('react');
    const { renderToString } = require('react-dom/server');
    const Page = require(path.join(SRC, file)).default;
    return renderToString(React.createElement('div', { className: wrapClass }, React.createElement(Page)));
  });
}

/** Only the rules that can touch this HTML, in the same order. alsoClasses = classes the page switches on later. */
function usedCss(css, html, alsoClasses = []) {
  const classes = new Set(alsoClasses);
  for (const m of html.matchAll(/class="([^"]*)"/g)) m[1].split(/\s+/).forEach((c) => c && classes.add(c));
  const tags = new Set(['html', 'body', '*']);
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)/g)) tags.add(m[1]);
  const fits = (sel) => {
    let ok = true;
    sel.walk((n) => {
      let p = n.parent;
      while (p) { if (p.type === 'pseudo' && p.value === ':not') return; p = p.parent; }
      if (n.type === 'class' && !classes.has(n.value)) ok = false;
      if (n.type === 'tag' && !tags.has(n.value.toLowerCase())) ok = false;
      if (n.type === 'id' && n.value !== 'root') ok = false;
    });
    return ok;
  };
  const root = postcss.parse(css);
  root.walkComments((c) => c.remove());
  root.walkAtRules(/^(import|charset|font-face)$/, (a) => a.remove());
  root.walkRules((r) => {
    if (r.parent.type === 'atrule' && /keyframes$/.test(r.parent.name)) return;
    const keep = [];
    parseSelector((s) => s.each((one) => { if (fits(one)) keep.push(one.toString().trim()); })).processSync(r.selector);
    if (keep.length) r.selector = keep.join(','); else r.remove();
  });
  const moving = new Set();
  root.walkDecls(/^animation/, (d) => d.value.split(/[\s,]+/).forEach((w) => moving.add(w)));
  root.walkAtRules(/keyframes$/, (a) => { if (!moving.has(a.params)) a.remove(); });
  root.walkAtRules((a) => { if (a.nodes && !a.nodes.length) a.remove(); });
  return root.toString();
}

module.exports = { renderStatic, usedCss };
