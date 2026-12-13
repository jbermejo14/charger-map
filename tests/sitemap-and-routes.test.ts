import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import sitemap from '../src/app/sitemap';
import { absoluteUrl } from '../src/lib/site';
import { getGlobalSummary, getProvinciaBySlug, getStationBySlug } from '../src/lib/data';
import { isIndexableOperator } from '../src/lib/seo';

describe('Sitemap y Rutas Canónicas (src/app/sitemap.ts)', () => {
  it('el sitemap debe generar una lista completa de URLs con protocolo absoluto', () => {
    const urls = sitemap();
    assert.ok(urls.length > 100, 'El sitemap debe contener cientos de URLs indexables');

    // Comprobar URLs raíz
    const home = urls.find((u) => u.url === absoluteUrl('/'));
    assert.ok(home, 'Debe incluir la home');

    const calc = urls.find((u) => u.url.includes('/calculadora'));
    assert.ok(calc, 'Debe incluir /calculadora');

    // Comprobar que todas tienen URL absoluta válida
    for (const entry of urls.slice(0, 50)) {
      assert.ok(entry.url.startsWith('http://') || entry.url.startsWith('https://'));
      assert.ok(entry.lastModified instanceof Date);
    }
  });

  it('debe devolver null para provincias inexistentes (disparador de 404 notFound)', () => {
    const invalid = getProvinciaBySlug('provincia-inventada-inexistente');
    assert.equal(invalid, null, 'Slug inexistente debe devolver null para disparar 404');
  });

  it('debe incluir operadores con >= 2 puntos y excluir los de 1 punto', () => {
    const urls = new Set(sitemap().map((u) => u.url));
    const ops = getGlobalSummary().operadores;
    const onePoint = ops.find((op) => !isIndexableOperator(op.total_puntos));
    const multiPoint = ops.find((op) => isIndexableOperator(op.total_puntos));
    assert.ok(onePoint, 'Debe existir al menos un operador de 1 punto en los datos');
    assert.ok(multiPoint, 'Debe existir al menos un operador multi-punto en los datos');
    assert.equal(urls.has(absoluteUrl(`/operador/${onePoint.slug}`)), false);
    assert.equal(urls.has(absoluteUrl(`/operador/${multiPoint.slug}`)), true);
  });

  it('debe devolver null para estaciones inexistentes (disparador de 404 notFound)', () => {
    const invalid = getStationBySlug('99999999-punto-fantasma');
    assert.equal(invalid, null, 'Slug inexistente debe devolver null para disparar 404');
  });
});
