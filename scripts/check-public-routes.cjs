/* eslint-disable @typescript-eslint/no-require-imports */
// Read-only smoke check. Never submits forms or contacts the product apps.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function data(file) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText, { exports });
  return exports;
}
const { siteNavigation } = data('src/data/siteNavigation.ts');
const { templateCatalog } = data('src/data/templateCatalog.ts');
const { appCatalog } = data('src/data/appCatalog.ts');
const { COMMERCE_PATH, commercialRedirects } = data('src/data/commercialRoutes.ts');
const paths = new Set(['/', '/privacidade', ...siteNavigation.flatMap(g => g.links.map(([, href]) => href)),
  ...templateCatalog.map(item => item.href), ...appCatalog.map(item => item.path)]);
const origin = process.argv[2] || 'http://localhost:3000';
(async () => {
  for (const path of paths) {
    const url = new URL(path, origin);
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
    const html = await response.text();
    assert.match(html, /<h1[\s>]/, `${path}: missing h1`);
    assert.match(html, /<title>[^<]+<\/title>/, `${path}: missing title`);
    if (url.hash) assert.ok(html.includes(`id="${url.hash.slice(1)}"`), `${path}: missing anchor`);
    console.log(`OK ${path}`);
  }
  const commerceResponse = await fetch(new URL(COMMERCE_PATH, origin));
  const commerceHtml = await commerceResponse.text();
  assert.ok(commerceHtml.includes(`rel="canonical" href="https://nexusync.online${COMMERCE_PATH}"`), 'Unified offer: canonical URL');
  assert.doesNotMatch(commerceHtml, /\b(?:Presence|Pulse|Escolher Go)\b/, 'Unified offer must not advertise retired site plans');
  for (const path of ['/templates/ferragem-total', '/templates/cardapio-lancheria', '/templates/streetwear']) {
    assert.ok(commerceHtml.includes(`href="${path}"`), `Unified offer: demo ${path}`);
  }
  for (const route of commercialRedirects) {
    const source = new URL(route.source, origin);
    source.searchParams.set('utm_source', 'nexusync-check');
    const response = await fetch(source, { redirect: 'manual', signal: AbortSignal.timeout(60000) });
    assert.equal(response.status, 308, `${route.source}: permanent redirect`);
    const location = new URL(response.headers.get('location'), origin);
    const expected = new URL(route.destination, origin);
    assert.equal(location.pathname, expected.pathname, `${route.source}: destination`);
    assert.equal(location.hash, expected.hash, `${route.source}: destination anchor`);
    assert.equal(location.searchParams.get('utm_source'), 'nexusync-check', `${route.source}: preserve campaign attribution`);
    if (location.hash) {
      const target = await (await fetch(new URL(location.pathname, origin))).text();
      assert.ok(target.includes(`id="${location.hash.slice(1)}"`), `${route.source}: anchor exists`);
    }
    console.log(`OK redirect ${route.source}`);
  }
  for (const path of ['/sitemap.xml', '/robots.txt']) {
    const response = await fetch(new URL(path, origin));
    assert.equal(response.status, 200, path);
    const body = await response.text();
    assert.ok(body.includes(path === '/sitemap.xml' ? 'https://nexusync.online/arcsync' : 'sitemap.xml'), path);
    if (path === '/sitemap.xml') {
      assert.ok(body.includes(`https://nexusync.online${COMMERCE_PATH}`), 'Sitemap contains the canonical commercial page');
      for (const route of commercialRedirects) assert.ok(!body.includes(`<loc>https://nexusync.online${route.source}</loc>`), `Sitemap excludes ${route.source}`);
    }
    console.log(`OK ${path}`);
  }
  console.log(`Passed: ${paths.size} public destinations, ${commercialRedirects.length} permanent redirects, campaign parameters, unified offer, sitemap and robots.`);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
