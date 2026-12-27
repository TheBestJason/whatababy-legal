// One-off: add FAQ/comparison footer links, MobileApplication JSON-LD and (root only) msvalidate to the home pages.
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2];
const F = require(path.join(ROOT, '_src/faq-i18n.js'));
const SITE = 'https://whatababy.dimitec.ca';
const hreflang = l => ({ 'pt-br': 'pt-BR', zh: 'zh-Hans' }[l] || l);
for (const l of Object.keys(F)) {
  const file = path.join(ROOT, l === 'en' ? 'index.html' : `${l}/index.html`);
  let h = fs.readFileSync(file, 'utf8');
  if (!h.includes('href="faq/"')) {
    const re = /(terms\.html">[^<]*<\/a>)( · <a href="https:\/\/www\.dimitec\.ca\/press">)/;
    if (!re.test(h)) throw new Error('footer not found ' + l);
    h = h.replace(re, `$1 · <a href="faq/">${F[l].faq}</a> · <a href="alternatives/">${F[l].cmp}</a>$2`);
  }
  if (!h.includes('"MobileApplication"')) {
    const desc = h.match(/<meta name="description" content="([^"]*)"/)[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    const ld = { '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'WhataBaby: Video Baby Monitor', alternateName: 'WhataBaby',
      operatingSystem: 'Android 8.0+', applicationCategory: 'LifestyleApplication', applicationSubCategory: 'Baby monitor', inLanguage: hreflang(l),
      description: desc, url: `${SITE}/${l === 'en' ? '' : l + '/'}`, image: `${SITE}/img/feature.jpg`,
      installUrl: 'https://play.google.com/store/apps/details?id=com.dimitec.whatababy', downloadUrl: 'https://play.google.com/store/apps/details?id=com.dimitec.whatababy',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: 'Dimitec Technologies Inc.', url: 'https://www.dimitec.ca/', email: 'support@dimitec.ca' } };
    h = h.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`);
  }
  if (l === 'en' && !h.includes('msvalidate.01')) {
    h = h.replace(/(<meta name="viewport"[^>]*>\n)/, '$1<meta name="msvalidate.01" content="25774F3B33B5F05448AE809F3C4D613A">\n');
  }
  fs.writeFileSync(file, h);
}
console.log('patched');
