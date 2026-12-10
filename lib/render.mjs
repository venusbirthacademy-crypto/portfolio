// Ortak üretici: iki dilli (EN / TR) sayfayı HTML'e çevirir.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// ---------- yardımcılar ----------
// Tüm metinler HTML'e girmeden önce kaçışlanır: panelden girilen hiçbir şey kod olarak çalışamaz.
export const esc = (s = '') =>
  String(s)
    .replace(/E-E-A-T/g, 'E-⁠E-⁠A-⁠T')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// Yalnızca https bağlantılarına izin verilir (javascript:, data: vb. reddedilir).
export const link = (u = '') => {
  const v = String(u).trim();
  return /^https:\/\/[^\s"'<>]+$/i.test(v) ? esc(v) : '#';
};
// Görseller yalnızca /assets/ klasöründen alınır.
export const img = (p = '') => {
  const v = String(p).trim();
  return /^\/assets\/[A-Za-z0-9_\-./]+$/.test(v) && !v.includes('..') ? esc(v) : '';
};
export const mail = (m = '') =>
  /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(String(m).trim()) ? esc(String(m).trim()) : '';
const arr = (x) => (Array.isArray(x) ? x : []);

export const LANGS = ['en', 'tr'];
export const pathFor = (lang) => (lang === 'en' ? '/' : '/tr/');

const ICON = {
  arrow: '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mail: '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7.5 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  linkedin: '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.54h.06c.53-1 1.82-2.04 3.75-2.04 4 0 4.74 2.63 4.74 6.05V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.69V21h-4V9.75Z"/></svg>',
};

// ---------- içerik yükleme ----------
export function loadContent(root, lang) {
  const read = (rel) => {
    try {
      return JSON.parse(readFileSync(join(root, 'content', rel), 'utf8'));
    } catch (e) {
      throw new Error(`content/${rel} okunamadı veya geçerli JSON değil: ${e.message}`);
    }
  };
  const common = read('common.json');
  const c = { common, lang };
  for (const k of ['ui', 'site', 'hero', 'about', 'services', 'samples', 'career', 'contact']) c[k] = read(`${lang}/${k}.json`);
  // Vaka çalışması isteğe bağlıdır: content/<dil>/case.json yoksa bölüm gösterilmez.
  c.caseStudy = existsSync(join(root, 'content', lang, 'case.json')) ? read(`${lang}/case.json`) : null;
  c.caseStudy2 = existsSync(join(root, 'content', lang, 'case2.json')) ? read(`${lang}/case2.json`) : null;
  return c;
}

const chips = (list, cls = '') => `<ul class="chips ${cls}">${arr(list).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;

// ---------- bir dilin görünümü (üst bar + ana içerik + alt bar) ----------
// opts.mode: 'site' (gerçek bağlantılarla dil değiştirir) | 'preview' (tek dosyada düğmeyle dil değiştirir)
// opts.idp: önizlemede iki dilin aynı sayfada çakışmaması için kimlik öneki
export function renderView(c, opts = {}) {
  const { common, ui, site, hero, about, services, samples, caseStudy, caseStudy2, career, contact, lang } = c;
  const mode = opts.mode || 'site';
  const idp = opts.idp || '';
  const fullName = `${common.name}, ${common.credentials}`;
  const email = mail(common.email);
  const linkedin = link(common.linkedin);
  const other = lang === 'en' ? 'tr' : 'en';
  const year = new Date().getFullYear();
  const H = (id) => `#${idp}${id}`;

  const secHead = (no, eyebrow, title, intro = '') => `
      <header class="sec-head reveal">
        <p class="sec-no"><span>${no}</span>${esc(eyebrow)}</p>
        <h2>${esc(title)}</h2>
        ${intro ? `<p class="sec-intro">${esc(intro)}</p>` : ''}
      </header>`;

  const switcher =
    mode === 'preview'
      ? `<span class="lang-sw" role="group" aria-label="${esc(ui.switchAria)}"><span class="cur" aria-current="true">${esc(ui.currentCode)}</span><button type="button" class="alt" data-lang="${other}" lang="${other}" title="${esc(ui.otherName)}">${esc(ui.otherCode)}</button></span>`
      : `<span class="lang-sw" role="group" aria-label="${esc(ui.switchAria)}"><span class="cur" aria-current="true">${esc(ui.currentCode)}</span><a class="alt" href="${pathFor(other)}" hreflang="${other}" lang="${other}" title="${esc(ui.otherName)}">${esc(ui.otherCode)}</a></span>`;

  const nav = arr(ui.nav).slice();
  if (caseStudy && !nav.some((n) => n.id === 'case')) {
    const at = nav.findIndex((n) => n.id === 'work');
    nav.splice(at >= 0 ? at + 1 : nav.length, 0, { id: 'case', label: caseStudy.navLabel || caseStudy.eyebrow });
  }
  const careerNo = caseStudy ? '05' : '04';
  const contactNo = caseStudy ? '06' : '05';
  const header = `
  <header class="site-header">
    <div class="wrap bar">
      <a class="brand" href="${H('top')}" aria-label="${esc(fullName)}">
        <span class="mono" aria-hidden="true">SK</span>
        <span class="brand-text"><strong>${esc(common.name)}</strong><small>${esc(site.role)}</small></span>
      </a>
      <nav class="nav-desktop" aria-label="${esc(ui.mainNav)}">
        ${nav.map((n) => `<a href="${H(n.id)}">${esc(n.label)}</a>`).join('')}
      </nav>
      ${switcher}
      ${email ? `<a class="btn btn-small nav-cta" href="mailto:${email}">${ICON.mail}<span>${esc(ui.headerCta)}</span></a>` : ''}
      <details class="menu">
        <summary aria-label="${esc(ui.menuToggle)}"><span class="burger" aria-hidden="true"></span></summary>
        <nav class="menu-panel" aria-label="${esc(ui.mobileNav)}">
          ${nav.map((n) => `<a href="${H(n.id)}">${esc(n.label)}</a>`).join('')}
        </nav>
      </details>
    </div>
  </header>`;

  const photo = opts.photoSrc || img(common.photo);
  const stampText = esc((hero.stamp || '').toUpperCase());
  const heroHtml = `
  <section class="hero" id="${idp}top">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="eyebrow"><span class="rule"></span>${esc(hero.eyebrow)}</p>
        <p class="name-line">${esc(fullName)}</p>
        <h1>${esc(hero.headlineBefore)}<em>${esc(hero.headlineAccent)}</em>${esc(hero.headlineAfter)}</h1>
        <p class="lead">${esc(hero.lead)}</p>
        <div class="cta-row">
          ${email ? `<a class="btn btn-primary" href="mailto:${email}">${ICON.mail}<span>${esc(hero.primaryCta)}</span></a>` : ''}
          <a class="btn btn-ghost" href="${H('work')}"><span>${esc(hero.secondaryCta)}</span>${ICON.arrow}</a>
        </div>
        <ul class="badges" aria-label="${esc(ui.badgesAria)}">
          ${arr(hero.badges).map((b) => `<li>${esc(b)}</li>`).join('')}
        </ul>
      </div>
      <figure class="portrait">
        <div class="arch">
          ${photo ? `<img src="${photo}" alt="${esc(hero.photoAlt)}" width="764" height="766" fetchpriority="high" decoding="async">` : ''}
        </div>
        <svg class="stamp" viewBox="0 0 160 160" aria-hidden="true" focusable="false">
          <defs><path id="${idp}stampPath" d="M80,80 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0"/></defs>
          <circle cx="80" cy="80" r="76" class="stamp-bg"/>
          <circle cx="80" cy="80" r="40" class="stamp-ring"/>
          <text class="stamp-text"><textPath href="#${idp}stampPath" textLength="360" lengthAdjust="spacing">${stampText}</textPath></text>
          <path class="stamp-cross" d="M80 66v28M66 80h28"/>
        </svg>
      </figure>
    </div>
    <div class="wrap">
      <dl class="stats reveal">
        ${arr(hero.stats).map((s) => `<div><dt>${esc(s.value)}</dt><dd>${esc(s.label)}</dd></div>`).join('')}
      </dl>
    </div>
  </section>`;

  const aboutHtml = `
  <section class="section" id="${idp}about">
    <div class="wrap">
      ${secHead('01', about.eyebrow, about.title)}
      <div class="about-grid">
        <div class="about-copy reveal">
          ${arr(about.paragraphs).map((p, i) => `<p class="${i === 0 ? 'first' : ''}">${esc(p)}</p>`).join('')}
          <blockquote class="pull"><p>${esc(about.quote)}</p></blockquote>
        </div>
        <aside class="why reveal">
          <h3>${esc(about.whyTitle)}</h3>
          <ul class="checks">
            ${arr(about.why).map((w) => `<li>${ICON.check}<span>${esc(w)}</span></li>`).join('')}
          </ul>
        </aside>
      </div>
      <div class="academic reveal">
        <h3>${esc(about.academicTitle)}</h3>
        <p>${esc(about.academicText)}</p>
        <p class="academic-why">${esc(about.academicWhy)}</p>
      </div>
    </div>
  </section>`;

  const servicesHtml = `
  <section class="section tint" id="${idp}services">
    <div class="wrap">
      ${secHead('02', services.eyebrow, services.title, services.intro)}
      <ol class="service-grid">
        ${arr(services.items)
          .map(
            (s, i) => `
        <li class="service reveal">
          <span class="service-no">${String(i + 1).padStart(2, '0')}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
          ${arr(s.points).length ? `<ul class="points">${arr(s.points).map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        </li>`
          )
          .join('')}
      </ol>
      <div class="topics reveal">
        <h3>${esc(services.topicsTitle)}</h3>
        ${chips(services.topics)}
      </div>
      <div class="process">
        <h3 class="process-title reveal">${esc(services.processTitle)}</h3>
        <ol class="steps">
          ${arr(services.process)
            .map(
              (p, i) => `
          <li class="step reveal">
            <span class="step-no">${i + 1}</span>
            <h4>${esc(p.title)}</h4>
            <p>${esc(p.text)}</p>
          </li>`
            )
            .join('')}
        </ol>
      </div>
    </div>
  </section>`;

  const samplesHtml = `
  <section class="section" id="${idp}work">
    <div class="wrap">
      ${secHead('03', samples.eyebrow, samples.title, samples.intro)}
      <ol class="refs">
        ${arr(samples.items)
          .map(
            (s, i) => `
        <li class="ref reveal">
          <a href="${link(s.url)}" target="_blank" rel="noopener noreferrer">
            <span class="ref-no">[${i + 1}]</span>
            <span class="ref-body">
              <span class="ref-type">${esc(s.type)}</span>
              <span class="ref-title">${esc(s.title)}</span>
              <span class="ref-text">${esc(s.text)}</span>
            </span>
            <span class="ref-go"><span>${esc(samples.linkLabel)}</span>${ICON.arrow}</span>
          </a>
        </li>`
          )
          .join('')}
      </ol>
      <div class="topics reveal">
        <h3>${esc(samples.topicsTitle)}</h3>
        ${chips(samples.topics, 'soft')}
      </div>
    </div>
  </section>`;

  const caseBlock = (cs, withHeading) => {
    const url = link(cs.url);
    return `
      ${withHeading && cs.heading ? `<h3 class="group-title reveal">${esc(cs.heading)}</h3>` : ''}
      <div class="about-grid case-item">
        <div class="about-copy case-copy reveal">
          <p class="ref-type">${esc(cs.type)}</p>
          <h3>${esc(cs.projectTitle)}</h3>
          <p>${esc(cs.project)}</p>
          ${url !== '#' ? `<a class="btn btn-ghost case-link" href="${url}" target="_blank" rel="noopener noreferrer"><span>${esc(cs.linkLabel)}</span>${ICON.arrow}</a>` : ''}
        </div>
        <aside class="why reveal">
          <h3>${esc(cs.doneTitle)}</h3>
          <ul class="checks">
            ${arr(cs.done).map((d) => `<li>${ICON.check}<span>${esc(d)}</span></li>`).join('')}
          </ul>
        </aside>
      </div>
      ${arr(cs.outcome).length ? `<div class="academic reveal"><h3>${esc(cs.outcomeTitle)}</h3><ul class="case-outcome">${arr(cs.outcome).map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div>` : ''}
      ${cs.approach ? `<div class="academic reveal"><h3>${esc(cs.approachTitle)}</h3><p>${esc(cs.approach)}</p></div>` : ''}`;
  };
  const caseHtml = caseStudy
    ? `
  <section class="section tint" id="${idp}case">
    <div class="wrap">
      ${secHead('04', caseStudy.eyebrow, caseStudy.title, caseStudy.intro)}${caseBlock(caseStudy, !!caseStudy2)}${caseStudy2 ? caseBlock(caseStudy2, true) : ''}
    </div>
  </section>`
    : '';

  const entry = (e) => `
        <article class="entry reveal">
          <p class="entry-period">${esc(e.period)}</p>
          <div class="entry-body">
            <h4>${esc(e.role)}</h4>
            <p class="entry-org">${esc(e.org)}</p>
            ${arr(e.bullets).length ? `<ul>${arr(e.bullets).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            ${arr(e.links).length ? `<p class="entry-links">${arr(e.links).map((l) => `<a href="${link(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}${ICON.arrow}</a>`).join('')}</p>` : ''}
          </div>
        </article>`;

  const careerHtml = `
  <section class="section${caseStudy ? '' : ' tint'}" id="${idp}experience">
    <div class="wrap">
      ${secHead(careerNo, career.eyebrow, career.title)}
      <h3 class="group-title reveal">${esc(career.experienceTitle)}</h3>
      <div class="timeline">${arr(career.experience).map(entry).join('')}</div>
      <h3 class="group-title reveal">${esc(career.clinicalTitle)}</h3>
      <div class="timeline">${arr(career.clinical).map(entry).join('')}</div>

      <div class="duo">
        <div>
          <h3 class="group-title reveal">${esc(career.educationTitle)}</h3>
          ${arr(career.education)
            .map(
              (e) => `
          <article class="mini reveal">
            <p class="entry-period">${esc(e.period)}</p>
            <h4>${esc(e.degree)}</h4>
            <p class="entry-org">${esc(e.school)}</p>
            ${e.note ? `<p class="note">${esc(e.note)}</p>` : ''}
          </article>`
            )
            .join('')}
        </div>
        <div>
          <h3 class="group-title reveal">${esc(career.publicationsTitle)}</h3>
          ${arr(career.publications)
            .map(
              (p) => `
          <article class="mini reveal">
            <p class="entry-period">${esc(p.year)}</p>
            <h4 class="pub-title">${esc(p.title)}</h4>
            <p class="entry-org">${esc(p.venue)}</p>
            <p class="note">${esc(p.authors)}</p>
          </article>`
            )
            .join('')}
        </div>
      </div>

      <h3 class="group-title reveal">${esc(career.certificationsTitle)}</h3>
      <ul class="certs">
        ${arr(career.certifications)
          .map(
            (x) => `
        <li class="cert reveal">
          <span class="cert-issuer">${esc(x.issuer)}</span>
          <span class="cert-name">${esc(x.name)}</span>
          <span class="cert-valid">${esc(x.validity)}</span>
        </li>`
          )
          .join('')}
      </ul>
      ${arr(career.trainings).length ? `<ul class="trainings reveal">${arr(career.trainings).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    </div>
  </section>`;

  const contactHtml = `
  <section class="section contact" id="${idp}contact">
    <div class="wrap contact-grid">
      <div class="reveal">
        <p class="sec-no light"><span>${contactNo}</span>${esc(contact.eyebrow)}</p>
        <h2>${esc(contact.title)}</h2>
        <p class="contact-text">${esc(contact.text)}</p>
        <p class="contact-pricing">${esc(contact.pricing)}</p>
      </div>
      <div class="contact-card reveal">
        ${email ? `<a class="mail-big" href="mailto:${email}">${esc(email)}</a>` : ''}
        <div class="cta-row">
          ${email ? `<a class="btn btn-light" href="mailto:${email}">${ICON.mail}<span>${esc(contact.emailLabel)}</span></a>` : ''}
          <a class="btn btn-outline-light" href="${linkedin}" target="_blank" rel="noopener noreferrer">${ICON.linkedin}<span>${esc(contact.linkedinLabel)}</span></a>
        </div>
        <p class="avail"><span class="dot" aria-hidden="true"></span>${esc(site.availability)}</p>
      </div>
    </div>
  </section>`;

  const footer = `
  <footer class="site-footer">
    <div class="wrap foot">
      <p>© ${year} ${esc(fullName)}</p>
      <p><a href="${H('top')}">${esc(ui.backToTop)}</a></p>
    </div>
  </footer>`;

  return { header, main: `<main id="${idp}content">${heroHtml}${aboutHtml}${servicesHtml}${samplesHtml}${caseHtml}${careerHtml}${contactHtml}\n  </main>`, footer };
}

// ---------- tam HTML belgesi (gerçek site) ----------
export function renderDocument(root, lang) {
  const c = loadContent(root, lang);
  const { common, ui, site, services } = c;
  const fullName = `${common.name}, ${common.credentials}`;
  const siteUrl = /^https:\/\/[^\s"'<>]+$/i.test(common.siteUrl || '') ? String(common.siteUrl).replace(/\/+$/, '') : '';
  const other = lang === 'en' ? 'tr' : 'en';
  const selfUrl = siteUrl ? siteUrl + pathFor(lang) : '';

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: common.name,
    honorificSuffix: common.credentials,
    jobTitle: site.role,
    description: site.metaDescription,
    inLanguage: lang,
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Near East University' },
    knowsAbout: arr(services.topics).concat(arr(ui.knowsExtra)),
    sameAs: [common.linkedin].filter((u) => /^https:\/\//.test(u || '')),
  };
  if (selfUrl) person.url = selfUrl;
  const jsonLd = JSON.stringify(person).replace(/</g, '\\u003c');

  const ogImage = siteUrl && existsSync(join(root, 'assets', 'og.jpg')) ? `${esc(siteUrl)}/assets/og.jpg` : '';
  const alternates = siteUrl
    ? `<link rel="canonical" href="${esc(selfUrl)}">
  <link rel="alternate" hreflang="en" href="${esc(siteUrl)}/">
  <link rel="alternate" hreflang="tr" href="${esc(siteUrl)}/tr/">
  <link rel="alternate" hreflang="x-default" href="${esc(siteUrl)}/">`
    : '';
  const v = renderView(c, { mode: 'site' });

  return `<!doctype html>
<html lang="${esc(ui.htmlLang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(site.metaTitle)}</title>
  <meta name="description" content="${esc(site.metaDescription)}">
  <meta name="author" content="${esc(fullName)}">
  <meta name="theme-color" content="#f8f0e7">
  <meta name="color-scheme" content="light">
  ${alternates}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${esc(ui.ogLocale)}">
  <meta property="og:locale:alternate" content="${other === 'tr' ? 'tr_TR' : 'en_US'}">
  <meta property="og:title" content="${esc(site.metaTitle)}">
  <meta property="og:description" content="${esc(site.metaDescription)}">
  ${selfUrl ? `<meta property="og:url" content="${esc(selfUrl)}">` : ''}
  ${ogImage ? `<meta property="og:image" content="${ogImage}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ogImage}">` : '<meta name="twitter:card" content="summary">'}
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&display=swap">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
  <a class="skip" href="#content">${esc(ui.skip)}</a>
${v.header}
${v.main}
${v.footer}
  <script src="/main.js" defer></script>
</body>
</html>
`;
}

export function siteUrlOf(root) {
  const c = JSON.parse(readFileSync(join(root, 'content', 'common.json'), 'utf8'));
  return /^https:\/\/[^\s"'<>]+$/i.test(c.siteUrl || '') ? String(c.siteUrl).replace(/\/+$/, '') : '';
}
