// Usage: node build.mjs   -> regenerates index.html, <slug>/index.html, ios-waitlist/index.html, sitemap.xml (smart links are served by get.php + .htaccess) from apps.json
import fs from 'node:fs'; import path from 'node:path';
const cfg = JSON.parse(fs.readFileSync('apps.json', 'utf8'));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const w = (f, c) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); };
const head = (title, desc, rel, extra = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<meta name="theme-color" content="#0b0b1e"><link rel="icon" href="${rel}${cfg.apps[0].icon}">
<link rel="stylesheet" href="${rel}assets/style.css">${extra}</head>`;
const ga = cfg.site.gaId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${cfg.site.gaId}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${cfg.site.gaId}');</script>` : '';
const data = a => ({ slug: a.slug, name: a.name, android: a.android, ios: a.ios, gaId: cfg.site.gaId });
const btns = (a, rel) => `<div class="stores">
${a.android ? `<a class="store play" data-store="android" href="https://play.google.com/store/apps/details?id=${a.android}">Get it on <b>Google Play</b></a>` : ''}
${a.ios ? `<a class="store ios" data-store="ios" href="${esc(a.ios)}">Download on the <b>App Store</b></a>` : `<span class="store ios soon">Coming soon on <b>iPhone</b></span>`}
</div>`;
const shots = a => a.screenshots.length
  ? a.screenshots.map(s => `<div class="phone"><img loading="lazy" src="../${s}" alt="${esc(a.name)} screenshot"></div>`).join('')
  : a.steps.map((s, i) => `<div class="phone mock"><div class="notch"></div><img src="../${a.icon}" alt=""><div class="mstep">Step ${i + 1}</div><div class="mname">${esc(s)}</div></div>`).join('');

// index
const cards = cfg.apps.map(a => `<a class="card" style="--a:${a.accent};--b:${a.accent2}" href="${a.slug}/" data-utm>
<span class="ribbon">${esc(a.price)}</span><img class="icon" src="${a.icon}" alt="${esc(a.name)} icon">
<h2>${esc(a.name)}</h2><p class="cat">${esc(a.category)}</p><p>${esc(a.tagline)}</p>
<span class="cta">Get it free →</span></a>`).join('\n');
w('index.html', `${head(cfg.site.name + ' — Free smart apps for iPhone & Android', cfg.site.tagline, '', ga)}
<body><main class="wrap"><header class="hero"><div class="badge">100% FREE TO DOWNLOAD</div>
<h1>Smart apps. <span>Zero hassle.</span></h1><p>${esc(cfg.site.tagline)}</p></header>
<section class="grid">${cards}
<div class="card more"><h2>More apps coming soon</h2><p>PDF Scanner, AI English learning and more.</p></div></section>
<footer>© VHS · <a href="https://hatvott.github.io/privacy-app/privacy-policy.html">Privacy</a> · <a href="https://hatvott.github.io/privacy-app/terms.html">Terms</a></footer></main>
<script src="assets/go.js"></script></body></html>`);

for (const a of cfg.apps) {
  // app landing page
  w(`${a.slug}/index.html`, `${head(`${a.name} — ${a.category} (Free for Android & iPhone)`, a.tagline, '../', ga)}
<body style="--a:${a.accent};--b:${a.accent2}"><main class="wrap app"><nav><a href="../">← All apps</a></nav>
<section class="appHero"><img class="icon big" src="../${a.icon}" alt="${esc(a.name)} icon">
<div><div class="badge">${esc(a.price)}</div><h1>${esc(a.name)}</h1><p class="lead">${esc(a.tagline)}</p>
${btns(a, '../')}<p class="note">${esc(a.priceNote)}</p><p id="iosnote" class="note hl" hidden>iPhone version coming soon — it is free on Android today.</p></div></section>
<section class="phones">${shots(a)}</section>
<section class="feat">${a.features.map(f => `<div><h3>${esc(f[0])}</h3><p>${esc(f[1])}</p></div>`).join('')}</section>
<p class="desc">${esc(a.description)}</p>
<footer>© VHS · <a href="https://hatvott.github.io/privacy-app/privacy-policy.html">Privacy</a></footer></main>
<script src="../assets/go.js"></script></body></html>`);
}

// iOS waitlist
const wlApps = cfg.apps.map(a => `<div class="card" style="--a:${a.accent};--b:${a.accent2}"><img class="icon" src="../${a.icon}" alt="${esc(a.name)} icon"><h2>${esc(a.name)}</h2><p>${esc(a.tagline)}</p>
<a class="store play" data-store="android" href="https://play.google.com/store/apps/details?id=${a.android}">Get it on <b>Google Play — FREE</b></a></div>`).join('');
w('ios-waitlist/index.html', `${head('Coming soon on iPhone — ' + cfg.site.name, 'Our apps are coming to iPhone soon. Free on Android today.', '../', `<meta name="robots" content="noindex">` + ga)}
<body><main class="wrap"><nav><a href="../">← All apps</a></nav><header class="hero"><div class="badge">COMING SOON ON IPHONE</div>
<h1>iPhone version <span>coming soon</span></h1><p>We are bringing our apps to the App Store. Have an Android phone? They are <b>FREE</b> there today.</p></header>
<section class="grid">${wlApps}</section>
<footer>© VHS · <a href="https://hatvott.github.io/privacy-app/privacy-policy.html">Privacy</a></footer></main><script src="../assets/go.js"></script></body></html>`);
const base = cfg.site.baseUrl;
w('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}</loc></url>${cfg.apps.map(a => `<url><loc>${base}${a.slug}/</loc></url>`).join('')}</urlset>`);
w('robots.txt', `User-agent: *\nDisallow: /apps/get/\nDisallow: /apps/ios-waitlist/\nSitemap: ${base}sitemap.xml\n`);
console.log('built', cfg.apps.length, 'app(s)');
