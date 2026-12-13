import type { MetadataRoute } from 'next';
import { getGlobalSummary } from '@/lib/data';
import { absoluteUrl } from '@/lib/site';
import { isIndexableOperator } from '@/lib/seo';

export const dynamic = 'force-static';

const SITEMAP_LAST_MODIFIED = new Date('2026-12-13T00:00:00Z');

export default function sitemap(): MetadataRoute.Sitemap {
  const summary = getGlobalSummary();
  const lastModified = SITEMAP_LAST_MODIFIED;

  const routes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl('/'),
      lastModified,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: absoluteUrl(`/calculadora`),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  // Provincias
  for (const prov of summary.provincias) {
    routes.push({
      url: absoluteUrl(`/provincia/${prov.slug}`),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    });

    // Municipios
    for (const mun of prov.municipios) {
      if (mun.count > 0) {
        routes.push({
          url: absoluteUrl(`/provincia/${prov.slug}/${mun.slug}`),
          lastModified,
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    }
  }

  // Operadores (solo operadores con al menos 2 puntos; los de 1 punto llevan noindex)
  for (const op of summary.operadores) {
    if (isIndexableOperator(op.total_puntos)) {
      routes.push({
        url: absoluteUrl(`/operador/${op.slug}`),
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }

  return routes;
}
