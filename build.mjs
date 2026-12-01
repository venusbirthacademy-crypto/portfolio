// Seda Karatopuk portfolyo sitesi: bağımlılıksız, iki dilli (EN / TR) statik site üretici.
// Kullanım: node build.mjs  →  dist/ klasörünü üretir (Cloudflare Pages çıktı klasörü: dist)
//   dist/index.html     İngilizce (ana sayfa)
//   dist/tr/index.html  Türkçe
import { writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDocument, siteUrlOf, esc } from './lib/render.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'dist');

let enHtml, trHtml;
try {
  enHtml = renderDocument(root, 'en');
  trHtml = renderDocument(root, 'tr');
} catch (e) {
  console.error('HATA: ' + e.message);
  process.exit(1);
}
const siteUrl = siteUrlOf(root);

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'tr'), { recursive: true });
writeFileSync(join(out, 'index.html'), enHtml);
writeFileSync(join(out, 'tr', 'index.html'), trHtml);
writeFileSync(
  join(out, '404.html'),
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | Seda Karatopuk, MSc</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="/style.css"></head>
<body class="nf"><main class="nf-box"><p class="eyebrow"><span class="rule"></span>404</p>
<h1>Page not found.</h1><p class="lead">Sayfa bulunamadı. Return to the home page / Ana sayfaya dönün.</p>
<p class="cta-row"><a class="btn btn-primary" href="/"><span>English</span></a> <a class="btn btn-ghost" href="/tr/"><span>Türkçe</span></a></p></main></body></html>
`
);
cpSync(join(root, 'src', 'style.css'), join(out, 'style.css'));
cpSync(join(root, 'src', 'main.js'), join(out, 'main.js'));
cpSync(join(root, 'src', '_headers'), join(out, '_headers'));
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''}`);
if (siteUrl) {
  const alt = `<xhtml:link rel="alternate" hreflang="en" href="${esc(siteUrl)}/"/><xhtml:link rel="alternate" hreflang="tr" href="${esc(siteUrl)}/tr/"/><xhtml:link rel="alternate" hreflang="x-default" href="${esc(siteUrl)}/"/>`;
  writeFileSync(
    join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n  <url><loc>${esc(siteUrl)}/</loc>${alt}</url>\n  <url><loc>${esc(siteUrl)}/tr/</loc>${alt}</url>\n</urlset>\n`
  );
}
console.log(`Site üretildi → dist/  (EN ${(enHtml.length / 1024).toFixed(1)} KB, TR ${(trHtml.length / 1024).toFixed(1)} KB)`);
