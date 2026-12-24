import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { canonicalFor, DISCORD_URL, DOC_PAGES, DOCS_URL, REPO_URL, SITE_URL, seoDescription, seoKeywords, seoTitle } from './src/data/navigation';
import type { DocNavItem } from './src/types/docs';

type SeoPage = { path: string; title: string; description: string; keywords: string; page?: DocNavItem };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = (obj: object) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const ORG = { '@type': 'Organization', name: 'OpenOxide', url: SITE_URL, logo: `${SITE_URL}/logo.png`, sameAs: [REPO_URL, DISCORD_URL] };
const SITE = { '@type': 'WebSite', name: 'OpenOxide Docs', url: `${DOCS_URL}/`, publisher: ORG };

const SEO_PAGES: SeoPage[] = DOC_PAGES.map((p) => ({ path: p.path, title: seoTitle(p), description: seoDescription(p), keywords: seoKeywords(p), page: p }));
const NOT_FOUND: SeoPage = { path: '/404', title: 'Page Not Found | OpenOxide Docs', description: 'This docs page does not exist. Go to the OpenOxide documentation overview.', keywords: 'OpenOxide docs' };

// One TechArticle per doc page plus Docs > Page breadcrumbs.
const jsonLd = (s: SeoPage) => {
  const blocks: object[] = [{ '@context': 'https://schema.org', ...SITE }];
  const p = s.page;
  if (p) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: p.title,
      description: s.description,
      url: canonicalFor(p.path),
      image: `${DOCS_URL}/og.png`,
      inLanguage: 'en',
      articleSection: p.category,
      keywords: s.keywords,
      about: { '@type': 'SoftwareApplication', name: 'OpenOxide', applicationCategory: 'DeveloperApplication', operatingSystem: 'Linux', url: SITE_URL },
      isPartOf: SITE,
      publisher: ORG,
    });
    if (p.path !== '/') {
      const crumbs: [string, string][] = [['/', 'Docs'], [p.path, p.title]];
      blocks.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map(([path, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: canonicalFor(path) })),
      });
    }
  }
  return blocks.map(ld).join('\n    ');
};

// Plain-HTML fallback for crawlers that do not run JS; browsers with JS never show it.
const noscript = (s: SeoPage) => {
  const sections = s.page ? `<ul>${s.page.headings.map((h) => `<li><a href="${s.page!.path}#${h.id}">${esc(h.title)}</a></li>`).join('')}</ul>` : '';
  const links = DOC_PAGES.map((p) => `<li><a href="${p.path}">${esc(p.title)}</a></li>`).join('');
  return `<noscript><h1>${esc(s.page?.title ?? s.title)}</h1><p>${esc(s.description)}</p>${sections}<nav><ul>${links}</ul></nav></noscript>`;
};

const fill = (html: string, s: SeoPage) =>
  html
    .replaceAll('__SEO_TITLE__', esc(s.title))
    .replaceAll('__SEO_DESC__', esc(s.description))
    .replaceAll('__SEO_KEYWORDS__', esc(s.keywords))
    .replaceAll('__SEO_URL__', canonicalFor(s.path === '/404' ? '/' : s.path))
    .replace('<!--SEO_JSONLD-->', jsonLd(s))
    .replace('<!--SEO_NOSCRIPT-->', noscript(s));

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${DOC_PAGES.map((p) => `  <url><loc>${canonicalFor(p.path)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}
</urlset>
`;

// Writes one HTML file per doc page with its own <head>, so crawlers that skip JS and link previews see the right meta,
// and Vercel can serve every route on a hard refresh (cleanUrls maps /servers to servers.html).
function seoPrerender(): Plugin {
  return {
    name: 'seo-prerender',
    transformIndexHtml(html, ctx) {
      return ctx.server ? fill(html, SEO_PAGES[0]) : html;
    },
    generateBundle: {
      order: 'post', // Vite's HTML plugin emits index.html in generateBundle; run after it
      handler(_, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset') throw new Error('seo-prerender: index.html missing from bundle');
        const template = String(index.source);
        for (const s of SEO_PAGES) {
          if (s.path === '/') index.source = fill(template, s);
          else this.emitFile({ type: 'asset', fileName: `${s.path.slice(1)}.html`, source: fill(template, s) });
        }
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
        // Vercel serves 404.html with a real 404 status for any path without a file.
        const notFound = fill(template, NOT_FOUND).replace('content="index, follow"', 'content="noindex, follow"');
        this.emitFile({ type: 'asset', fileName: '404.html', source: notFound });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const port = Number(env.PORT) || 3333;

  return {
    plugins: [react(), tailwindcss(), seoPrerender()],
    server: {
      port,
      open: false,
    },
    preview: {
      port,
    },
  };
});
