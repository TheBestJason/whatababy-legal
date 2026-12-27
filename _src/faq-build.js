// Builds faq/index.html and <lang>/faq/index.html from _src/faq-i18n.js.
// Run from the repo root: node _src/faq-build.js
// _src/ starts with an underscore, so Jekyll does not publish it.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://whatababy.dimitec.ca';
const T = require('./faq-i18n.js');
const SEO = require('./seo.js'); // page titles and descriptions
const OLD = require('./old-device.js'); // adds the old phone or tablet question
const CRY = require("./cry.js"); // adds the cry detection question
const LANGS = Object.keys(T);
const hreflang = l => ({ 'pt-br': 'pt-BR', zh: 'zh-Hans' }[l] || l);
const RTL = require('./rtl.js'), dirAttr = l => (l === 'fa' ? ' dir="rtl"' : ''), finish = (l, h) => (l === 'fa' ? RTL(h) : h);
const dir = l => (l === 'en' ? 'faq/' : `${l}/faq/`);
const url = l => `${SITE}/${dir(l)}`;
// The language redirect script, copied from the home page so the FAQ behaves the same way.
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const redirect = home.match(/<script>\(function\(\)\{try\{var d=document[\s\S]*?<\/script>/)[0];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

for (const l of LANGS) {
  const o = OLD[l], gap = l === 'ja' || l === 'zh' ? '' : ' ';
  T[l].qa.splice(2, 0, [o.q, [o.a, o.b, o.c].join(gap)]);
  T[l].qa.splice(9, 0, CRY[l]); // just before the locked-phone question
  const t = T[l], up = l === 'en' ? '../' : '../../', lh = l === 'en' ? '' : l + '/';
  if (t.qa.length !== 15) throw new Error(`${l}: ${t.qa.length} questions`);
  const guides = `https://guides.dimitec.ca/${lh}`;
  const mail = '<a href="mailto:support@dimitec.ca">support@dimitec.ca</a>';
  const fill = s => s.replace(/\{G\}/g, `<a href="${guides}">`).replace(/\{\/G\}/g, '</a>')
    .replace(/\{A\}/g, `<a href="${up}${lh}alternatives/">`).replace(/\{\/A\}/g, '</a>').replace(/\{M\}/g, mail);
  const plain = s => fill(s).replace(/<[^>]+>/g, '');
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: hreflang(l), url: url(l),
    mainEntity: t.qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) };
  const play = `https://play.google.com/store/apps/details?id=com.dimitec.whatababy&amp;hl=${hreflang(l)}&amp;referrer=utm_source%3Dwebsite%26utm_medium%3Dsite%26utm_campaign%3Dfaq_${l.replace('-', '_')}`;
  const alts = LANGS.map(x => `<link rel="alternate" hreflang="${hreflang(x)}" href="${url(x)}">`).join('\n') +
    `\n<link rel="alternate" hreflang="x-default" href="${url('en')}">`;
  const menu = `<details class="lang-menu"><summary aria-label="Language">🌐 ${t.name}</summary><ul>` + LANGS.map(x =>
    `<li><a href="${up}${dir(x)}" hreflang="${hreflang(x)}" lang="${hreflang(x)}" data-lang="${x}"${x === l ? ' aria-current="true"' : ''}>${T[x].name}</a></li>`).join('') + '</ul></details>';
  const html = `<!DOCTYPE html>
<html lang="${hreflang(l)}"${dirAttr(l)}><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SEO[l].faq[0])}</title>
<meta name="description" content="${esc(SEO[l].faq[1])}">
<link rel="icon" href="${up}img/icon.png">
<link rel="stylesheet" href="${up}site.css">
<link rel="canonical" href="${url(l)}">
${alts}
<meta property="og:title" content="${esc(t.h1)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${url(l)}">
<meta property="og:image" content="${SITE}/img/feature.jpg">
<meta name="twitter:card" content="summary_large_image">
${redirect}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head><body>
<div class="top"><div class="wrap">
  <a class="brand" href="${up}${lh}"><img src="${up}img/icon.png" alt="">WhataBaby</a>
  <nav aria-label="Site"><a href="${up}${lh}">${t.home}</a><a href="${up}${lh}alternatives/">${t.cmp}</a><a href="${guides}">${t.guides}</a><a href="https://www.dimitec.ca/press">${t.press}</a>
    ${menu}
  </nav>
</div></div>
<main><div class="wrap narrow">
<h1>${t.h1}</h1>
${t.qa.map(([q, a]) => `<h2>${q}</h2>\n<p>${fill(a)}</p>`).join('\n')}
<p><a class="btn" href="${play}">${t.btn}</a></p>
</div></main>
<footer><div class="wrap">
  <div>${t.made.replace('{D}', '<a href="https://www.dimitec.ca/">Dimitec Technologies Inc.</a>')}<br>
  ${t.help} ${mail}</div>
  <div><a href="${up}privacy.html">${t.privacy}</a> · <a href="${up}terms.html">${t.terms}</a> · <a href="${up}${lh}alternatives/">${t.cmp}</a></div>
</div></footer>
</body></html>
`;
  fs.mkdirSync(path.join(ROOT, dir(l)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, dir(l), 'index.html'), finish(l, html));
  JSON.parse(JSON.stringify(ld));
}
console.log('built', LANGS.length, 'FAQ pages');
