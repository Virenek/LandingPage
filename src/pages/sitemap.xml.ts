import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE = 'https://michalkus.pl';

function entry(loc: string, priority: string, changefreq: string): string {
  return `  <url>
    <loc>${SITE}${loc}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

export const GET: APIRoute = async () => {
  const blogPosts = (await getCollection('blog')).filter(p => !p.data.draft);
  const caseStudies = (await getCollection('case-study')).filter(p => !p.data.draft);

  const urls = [
    entry('/', '1.0', 'monthly'),
    entry('/blog', '0.8', 'weekly'),
    entry('/case-study', '0.8', 'weekly'),
    ...blogPosts.map(p => entry(`/blog/${p.slug}`, '0.7', 'monthly')),
    ...caseStudies.map(p => entry(`/case-study/${p.slug}`, '0.7', 'monthly')),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
