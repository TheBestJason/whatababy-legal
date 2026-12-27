// Builds alternatives/index.html and <lang>/alternatives/index.html from _src/alt-i18n.js
// (page text) and _src/faq-i18n.js (header and footer labels). Run from the repo root: node _src/alt-build.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://whatababy.dimitec.ca';
const A = require('./alt-i18n.js'), F = require('./faq-i18n.js');
const SEO = require('./seo.js'); // page titles and descriptions
const LANGS = Object.keys(A);
const hreflang = l => ({ 'pt-br': 'pt-BR', zh: 'zh-Hans' }[l] || l);
const locale = l => ({ en: 'en-US', zh: 'zh-CN', fa: 'fa-IR-u-ca-gregory-nu-latn' }[l] || hreflang(l));
const RTL = require('./rtl.js'), dirAttr = l => (l === 'fa' ? ' dir="rtl"' : ''), finish = (l, h) => (l === 'fa' ? RTL(h) : h);
const dir = l => (l === 'en' ? 'alternatives/' : `${l}/alternatives/`);
const url = l => `${SITE}/${dir(l)}`;
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const redirect = home.match(/<script>\(function\(\)\{try\{var d=document[\s\S]*?<\/script>/)[0];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// Competitor facts from Google Play Canada (hl=en, gl=CA), checked 21 Dec 2026:
//   Baby Monitor 3G  com.tappytaps.android.babymonitor3g  paid CA$9.99, no "Contains ads" label, updated 2026-09-07
//   Bibino           com.tappytaps.android.bibino         free, "Contains ads" + "In-app purchases", updated 2026-12-17
//   Annie            cz.masterapp.annie3                  free, "In-app purchases", no ads label, 3-day trial, updated 2026-05-06
//   Cloud Baby Mon.  com.vigi.babymonitor                 paid CA$8.99, no ads label, updated 2026-12-19
//   tinyCam Monitor  com.alexvas.dvr                      free, "Contains ads", updated 2026-12-12; PRO (com.alexvas.dvr.pro) CA$6.99
const COLS = ['WhataBaby', 'Baby Monitor 3G', 'Bibino', 'Annie Baby Monitor', 'Cloud Baby Monitor', 'tinyCam Monitor'];
const UPDATED = [null, '2026-09-07', '2026-12-17', '2026-05-06', '2026-12-19', '2026-12-12'];

for (const l of LANGS) {
  const a = A[l], f = F[l], up = l === 'en' ? '../' : '../../', lh = l === 'en' ? '' : l + '/';
  if (!f) throw new Error(l + ' missing from faq-i18n.js');
  if (a.r.length !== 6 || a.get.length !== 6 || a.know.length !== 4) throw new Error(l + ' shape');
  const money = n => new Intl.NumberFormat(locale(l), { style: 'currency', currency: 'CAD' }).format(n);
  const date = d => new Intl.DateTimeFormat(locale(l), { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(d));
  const month = new Intl.DateTimeFormat(locale(l), { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date('2026-12-21'));
  const P = (s, n) => s.replace('{P}', money(n));
  const rows = [
    [a.needWB, a.needTwo, a.needTwo, a.needTwo, a.needTwo, a.needTiny],
    [a.adsNone, a.adsNotShown, a.adsYes, a.adsNotShown, a.adsNotShown, a.adsTiny],
    [a.priceWB, P(a.priceOnce, 9.99), a.priceBibino, a.priceAnnie, P(a.priceOnce, 8.99), P(a.priceTiny, 6.99)],
    [a.rangeWB, a.rangeRemote, a.rangeRemote, a.rangeRemote, a.rangeRemote, a.rangeTiny],
    [a.xWB, a.x3G, a.xBib, a.xAnnie, a.xCloud, a.xTiny],
    [`<strong>${month}</strong>`, ...UPDATED.slice(1).map(date)],
  ];
  const guides = `https://guides.dimitec.ca/${lh}`, mail = '<a href="mailto:support@dimitec.ca">support@dimitec.ca</a>';
  const fill = s => s.replace(/\{G\}/g, `<a href="${guides}">`).replace(/\{\/G\}/g, '</a>').replace(/\{M\}/g, mail);
  const play = `https://play.google.com/store/apps/details?id=com.dimitec.whatababy&amp;hl=${hreflang(l)}&amp;referrer=utm_source%3Dwebsite%26utm_medium%3Dsite%26utm_campaign%3Dalternatives_${l.replace('-', '_')}`;
  const alts = LANGS.map(x => `<link rel="alternate" hreflang="${hreflang(x)}" href="${url(x)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${url('en')}">`;
  const menu = `<details class="lang-menu"><summary aria-label="Language">🌐 ${f.name}</summary><ul>` + LANGS.map(x =>
    `<li><a href="${up}${dir(x)}" hreflang="${hreflang(x)}" lang="${hreflang(x)}" data-lang="${x}"${x === l ? ' aria-current="true"' : ''}>${F[x].name}</a></li>`).join('') + '</ul></details>';
  const li = ([b, t]) => `<li><strong>${b}</strong>${l === 'zh' ? '' : ' '}${t}</li>`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', '@id': url(l), url: url(l), name: a.h1.replace(/<[^>]+>/g, ''), description: SEO[l].alt[1], inLanguage: hreflang(l),
      about: { '@type': 'MobileApplication', name: 'WhataBaby', operatingSystem: 'Android 8.0+', url: `${SITE}/${lh}`, installUrl: 'https://play.google.com/store/apps/details?id=com.dimitec.whatababy' },
      publisher: { '@type': 'Organization', name: 'Dimitec Technologies Inc.', url: 'https://www.dimitec.ca/' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'WhataBaby', item: `${SITE}/${lh}` },
      { '@type': 'ListItem', position: 2, name: f.cmp || SEO[l].alt[0], item: url(l) }] }] };
  const html = `<!DOCTYPE html>
<html lang="${hreflang(l)}"${dirAttr(l)}><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SEO[l].alt[0])}</title>
<meta name="description" content="${esc(SEO[l].alt[1])}">
<link rel="icon" href="${up}img/icon.png">
<link rel="stylesheet" href="${up}site.css">
<link rel="canonical" href="${url(l)}">
${alts}
<meta property="og:title" content="${esc(a.ogt)}">
<meta property="og:description" content="${esc(a.desc)}">
<meta property="og:url" content="${url(l)}">
<meta property="og:image" content="${SITE}/img/feature.jpg">
<meta name="twitter:card" content="summary_large_image">
${redirect}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>.wrapx{overflow-x:auto;margin:1rem 0 1.5rem}
table.cmp{border-collapse:collapse;min-width:52rem;font-size:.9rem}
table.cmp th,table.cmp td{border:1px solid var(--line);padding:.5rem .6rem;text-align:start;vertical-align:top;width:auto}
table.cmp thead th{background:var(--soft);color:var(--fg)}table.cmp tbody th{color:var(--muted)}
table.cmp td:nth-child(2),table.cmp thead th:nth-child(2){background:var(--soft)}</style>
</head><body>
<div class="top"><div class="wrap">
  <a class="brand" href="${up}${lh}"><img src="${up}img/icon.png" alt="">WhataBaby</a>
  <nav aria-label="Site"><a href="${up}${lh}">${f.home}</a><a href="${up}${lh}faq/">${f.faq}</a><a href="${guides}">${f.guides}</a><a href="https://www.dimitec.ca/press">${f.press}</a>
    ${menu}
  </nav>
</div></div>
<main><div class="wrap narrow">
<h1>${a.h1}</h1>
<p>${a.intro}</p>

<h2>${a.getH}</h2>
<ul class="ticks">
${a.get.map(li).join('\n')}
</ul>
</div>

<div class="wrap">
<h2>${a.glance}</h2>
<p class="small">${a.note}</p>
<div class="wrapx"><table class="cmp">
<thead><tr><th></th>${COLS.map(c => `<th>${c}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r, i) => `<tr><th>${a.r[i]}</th>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div>
</div>

<div class="wrap narrow">
<h2>${a.knowH}</h2>
<ul class="ticks limits">
${a.know.map(li).join('\n')}
</ul>

<h2>${a.tryH}</h2>
<p>${fill(a.try)}</p>
<p><a class="btn" href="${play}">${f.btn}</a></p>
<p class="small">${a.tm}</p>
</div></main>
<footer><div class="wrap">
  <div>${f.made.replace('{D}', '<a href="https://www.dimitec.ca/">Dimitec Technologies Inc.</a>')}<br>
  ${f.help} ${mail}</div>
  <div><a href="${up}privacy.html">${f.privacy}</a> · <a href="${up}terms.html">${f.terms}</a> · <a href="${up}${lh}faq/">${f.faq}</a></div>
</div></footer>
</body></html>
`;
  fs.mkdirSync(path.join(ROOT, dir(l)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, dir(l), 'index.html'), finish(l, html));
}
console.log('built', LANGS.length, 'comparison pages');
