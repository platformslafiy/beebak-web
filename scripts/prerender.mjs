// Derleme sonrası: site sayfalarını statik HTML olarak üretir, sitemap.xml yazar.
// /panel gibi ön oluşturulmayan adresler için boş kabuk 404.html olarak kalır (GitHub Pages SPA yedeği).
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

process.env.NODE_ENV = 'production'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const { render, SEO, SITE, PRERENDER_PATHS, PACKAGES, FAQ } = await import(pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
const template = readFileSync(resolve(dist, 'index.html'), 'utf8')
writeFileSync(resolve(dist, '404.html'), template.replace('<!--head-extra-->', '<meta name="robots" content="noindex" />'))

// Ana stil dosyası sayfaya gömülür: yavaş bağlantıda ilk boyama için bir istek eksilir.
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/)
if (!cssLink) throw new Error('Stil bağlantısı bulunamadı')
const inlineCss = `<style>${readFileSync(resolve(dist, cssLink[1].slice(1)), 'utf8')}</style>`
const heroPreload = '<link rel="preload" as="image" type="image/webp" fetchpriority="high" media="(max-width: 940px)" imagesrcset="/img/hero-petek-m-480.webp 480w, /img/hero-petek-m-720.webp 720w, /img/hero-petek-m-960.webp 960w" imagesizes="100vw" />\n    ' +
  '<link rel="preload" as="image" type="image/webp" fetchpriority="high" media="(min-width: 941px)" imagesrcset="/img/hero-petek-480.webp 480w, /img/hero-petek-720.webp 720w, /img/hero-petek-960.webp 960w" imagesizes="48vw" />'

const organization = { '@context': 'https://schema.org', '@type': 'Organization', name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon-512.png`, email: SITE.email, slogan: SITE.slogan }
const extra = {
  '/': [organization, { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, inLanguage: 'tr' }],
  '/paketler': PACKAGES.map((p) => ({
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, brand: { '@type': 'Brand', name: SITE.name },
    description: `${p.audience} için yıllık abonelik. ${p.features.slice(0, 3).map((f) => f.text).join(', ')}.`,
    offers: { '@type': 'Offer', price: p.priceYear, priceCurrency: 'USD', url: `${SITE.url}/paketler`, availability: 'https://schema.org/PreOrder' },
  })),
  '/sss': [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }],
}

for (const path of PRERENDER_PATHS) {
  const seo = SEO[path]
  const canonical = SITE.url + (path === '/' ? '/' : path)
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(seo.description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(seo.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(seo.description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${canonical}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${canonical}`)
    .replace(cssLink[0], () => inlineCss)
    .replace('<!--head-extra-->', () => [path === '/' ? heroPreload : '', ...(extra[path] ?? []).map(ld)].filter(Boolean).join('\n    '))
    .replace('<div id="root"></div>', `<div id="root" data-prerendered="${path}">${render(path)}</div>`)
  if (!html.includes(`<div id="root" data-prerendered="${path}"><`)) throw new Error(`Ön oluşturma başarısız: ${path}`)
  const file = resolve(dist, path === '/' ? 'index.html' : `${path.slice(1)}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

const today = new Date().toISOString().slice(0, 10)
writeFileSync(resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  PRERENDER_PATHS.map((p) => `  <url><loc>${SITE.url}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n')
rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`Ön oluşturma tamam: ${PRERENDER_PATHS.length} sayfa, sitemap.xml, 404.html`)
