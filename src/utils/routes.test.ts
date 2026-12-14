import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRouteConfig,
  parseHrefDestination,
  resolveRouteFromPath,
} from './routes';

test('resolveRouteFromPath maps all requested html and clean URLs accurately', () => {
  assert.equal(resolveRouteFromPath('/'), 'home');
  assert.equal(resolveRouteFromPath('/index.html'), 'home');
  assert.equal(resolveRouteFromPath('/about.html'), 'about');
  assert.equal(resolveRouteFromPath('/about'), 'about');
  assert.equal(resolveRouteFromPath('/product.html'), 'product');
  assert.equal(resolveRouteFromPath('/features.html'), 'features');
  assert.equal(resolveRouteFromPath('/pricing.html'), 'pricing');
  assert.equal(resolveRouteFromPath('/contact.html'), 'contact');
  assert.equal(resolveRouteFromPath('/booking.html'), 'booking');
});

test('resolveRouteFromPath falls back to home for unknown paths', () => {
  assert.equal(resolveRouteFromPath('/unknown-page.html'), 'home');
});

test('each route has a unique descriptive page title and description', () => {
  const ids = [
    'home',
    'about',
    'product',
    'features',
    'pricing',
    'contact',
    'booking',
  ] as const;

  const titles = new Set<string>();
  for (const id of ids) {
    const cfg = getRouteConfig(id);
    assert.ok(cfg.title.includes('API Restaurant'));
    assert.ok(cfg.description.length > 40);
    titles.add(cfg.title);
  }
  assert.equal(titles.size, ids.length);
});

test('parseHrefDestination separates pathname and optional hash fragment', () => {
  assert.deepEqual(parseHrefDestination('/pricing.html#faq'), {
    pathname: '/pricing.html',
    hash: '#faq',
  });
  assert.deepEqual(parseHrefDestination('/about.html'), {
    pathname: '/about.html',
    hash: '',
  });
});
