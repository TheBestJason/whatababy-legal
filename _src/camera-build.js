// Builds camera-as-baby-monitor/index.html in every language from _src/camera-i18n.js, and puts a short
// pointer to it on the home, FAQ and comparison pages, in sitemap.xml and in llms.txt. Safe to run again.
// Run after the other builders and before dress.js:   node _src/camera-build.js && node _src/dress.js .
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SITE = 'https://whatababy.dimitec.ca', SLUG = 'camera-as-baby-monitor/';
const A = require('./camera-i18n.js'), F = require('./faq-i18n.js'), RTL = require('./rtl.js');
const DATE = '2026-12-28', LANGS = Object.keys(A);
const tag = l => ({ 'pt-br': 'pt-BR', zh: 'zh-Hans' }[l] || l), pre = l => (l === 'en' ? '' : `${l}/`), url = l => `${SITE}/${pre(l)}${SLUG}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), finish = (l, h) => (l === 'fa' ? RTL(h) : h);
const redirect = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/<script>\(function\(\)\{try\{var d=document[\s\S]*?<\/script>/)[0];
const mail = '<a href="mailto:support@dimitec.ca">support@dimitec.ca</a>';
for (const l of LANGS) {
  const a = A[l], f = F[l], up = l === 'en' ? '../' : '../../', lh = pre(l), guides = `https://guides.dimitec.ca/${lh}`;
  const fill = s => s.replace('{W}', `<a href="${up}${lh}">`).replace('{G}', `<a href="${guides}">`).replace('{L}', '<a href="https://www.dimitec.ca/camera-lookup/">').replace(/\{\/[WGL]\}/g, '</a>').replace('{M}', mail);
  const plain = s => s.replace(/\{\/?[A-Z]\}/g, '');
  const play = `https://play.google.com/store/apps/details?id=com.dimitec.whatababy&amp;hl=${tag(l)}&amp;referrer=utm_source%3Dwebsite%26utm_medium%3Dsite%26utm_campaign%3Dcamera_guide_${l.replace('-', '_')}`;
  const list = (x, t = 'ul') => `<${t}>\n${x.map(i => `<li>${fill(i)}</li>`).join('\n')}\n</${t}>`;
  const org = { '@type': 'Organization', name: 'Dimitec Technologies Inc.', url: 'https://www.dimitec.ca/' };
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url(l), url: url(l), headline: a.h, description: a.d, inLanguage: tag(l), datePublished: DATE, dateModified: DATE, image: `${SITE}/img/feature.jpg`, author: org, publisher: org },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'WhataBaby', item: `${SITE}/${lh}` }, { '@type': 'ListItem', position: 2, name: a.t, item: url(l) }] }] };
  const menu = `<details class="lang-menu"><summary aria-label="Language">🌐 ${f.name}</summary><ul>` + LANGS.map(x =>
    `<li><a href="${up}${pre(x)}${SLUG}" hreflang="${tag(x)}" lang="${tag(x)}" data-lang="${x}"${x === l ? ' aria-current="true"' : ''}>${F[x].name}</a></li>`).join('') + '</ul></details>';
  const html = `<!DOCTYPE html>
<html lang="${tag(l)}"${l === 'fa' ? ' dir="rtl"' : ''}><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(a.t)}</title>
<meta name="description" content="${esc(a.d)}">
<link rel="icon" href="${up}img/icon.png">
<link rel="stylesheet" href="${up}site.css">
<link rel="canonical" href="${url(l)}">
${LANGS.map(x => `<link rel="alternate" hreflang="${tag(x)}" href="${url(x)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('en')}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(a.h)}">
<meta property="og:description" content="${esc(a.d)}">
<meta property="og:url" content="${url(l)}">
<meta property="og:image" content="${SITE}/img/feature.jpg">
<meta name="twitter:card" content="summary_large_image">
${redirect}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>.wrapx{overflow-x:auto;margin:1rem 0 1.5rem}
table.ways{border-collapse:collapse;min-width:34rem}
table.ways th,table.ways td{border:1px solid var(--line);padding:.6rem .7rem;text-align:start;vertical-align:top;width:auto}
table.ways thead th{background:var(--soft);color:var(--fg)}</style>
</head><body>
<div class="top"><div class="wrap">
  <a class="brand" href="${up}${lh}"><img src="${up}img/icon.png" alt="">WhataBaby</a>
  <nav aria-label="Site"><a href="${up}${lh}">${f.home}</a><a href="${up}${lh}faq/">${f.faq}</a><a href="${guides}">${f.guides}</a>
    ${menu}
  </nav>
</div></div>
<main><div class="wrap narrow">
<h1>${a.h}</h1>
<p>${a.a}</p>
<h2>${a.nH}</h2>
${list(a.n)}
<h2>${a.pH}</h2>
<div class="wrapx"><table class="ways">
<thead><tr>${a.c.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead>
<tbody>
${a.p.map(r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>${a.lH}</h2>
${list(a.l)}
<h2>${a.oH}</h2>
${list(a.o, 'ol')}
<h2>${a.tH}</h2>
${list(a.x)}
<h2>${a.wH}</h2>
<p>${fill(a.w)}</p>
<p><a class="btn" href="${play}">${f.btn}</a></p>
<p class="small">${fill(a.r)}</p>
</div></main>
<footer><div class="wrap">
  <div>${f.made.replace('{D}', '<a href="https://www.dimitec.ca/">Dimitec Technologies Inc.</a>')}<br>
  ${f.help} ${mail}</div>
  <div><a href="${up}privacy.html">${f.privacy}</a> · <a href="${up}terms.html">${f.terms}</a> · <a href="${up}${lh}faq/">${f.faq}</a></div>
</div></footer>
</body></html>
`;
  if (/\{\/?[A-Z]\}/.test(html.replace(/<script>[\s\S]*?<\/script>/, ''))) throw Error(l + ': token left');
  fs.mkdirSync(path.join(ROOT, pre(l), SLUG), { recursive: true });
  fs.writeFileSync(path.join(ROOT, pre(l), SLUG, 'index.html'), finish(l, html));
  // The pointer on the pages people already find
  for (const p of ['', 'faq/', 'alternatives/']) {
    const file = path.join(ROOT, pre(l), p, 'index.html'), to = (p ? '../' : '') + SLUG;
    let h = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/<!--camera-guide-->[\s\S]*?<!--\/camera-guide-->\n/, '');
    const at = h.lastIndexOf('</main>'); if (at < 0) throw Error(file + ': no </main>');
    h = h.slice(0, at) + `<!--camera-guide--><section><div class="wrap narrow">\n  <h2>${a.h}</h2>\n  <p>${plain(a.d)}</p>\n  <p><a href="${to}">${a.t}</a></p>\n</div></section><!--/camera-guide-->\n` + h.slice(at);
    fs.writeFileSync(file, h);
  }
}
const map = path.join(ROOT, 'sitemap.xml'); let xml = fs.readFileSync(map, 'utf8').replace(new RegExp(`<url><loc>[^<]*/${SLUG}</loc>[\\s\\S]*?</url>\\n?`, 'g'), '');
const alts = LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${tag(x)}" href="${url(x)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${url('en')}"/>`;
fs.writeFileSync(map, xml.replace('</urlset>', LANGS.map(l => `<url><loc>${url(l)}</loc><lastmod>${DATE}</lastmod>${alts}</url>\n`).join('') + '</urlset>'));
const llms = path.join(ROOT, 'llms.txt'); let t = fs.readFileSync(llms, 'utf8');
if (!t.includes(SLUG)) fs.writeFileSync(llms, t.replace(/(- \[FAQ\]\(https:\/\/whatababy\.dimitec\.ca\/faq\/\)[^\n]*\n)/, `$1- [${A.en.h}](${url('en')}): what you need, where to put the camera, what to test, and when a dedicated monitor is better; in 14 languages\n`));
console.log('built', LANGS.length, 'camera guide pages');
