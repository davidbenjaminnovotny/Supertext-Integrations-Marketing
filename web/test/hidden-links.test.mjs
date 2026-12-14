import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isHiddenMenuLink, withoutHiddenLinks } from '../src/lib/hidden-links.js';

test('pricing links are left out of the menus in every form', () => {
  for (const url of ['/pricing', '/en/pricing', '/de-ch/pricing', '/gsw-zh/pricing?platform=x', 'https://integrations.supertext.com/fr-ch/pricing'])
    assert.ok(isHiddenMenuLink(url), url);
  for (const url of ['/integrations', '/en/sdk', '/en/pricing-faq', 'https://www.supertext.com/en/pricing']) assert.ok(!isHiddenMenuLink(url), url);
  const nav = [{ label: 'Integrations', url: '/integrations', links: [{ url: '/integrations/joomla' }, { url: '/pricing' }] }, { label: 'Pricing', url: '/pricing' }, { label: 'SDK', url: '/sdk' }];
  assert.deepEqual(withoutHiddenLinks(nav).map((g) => g.label), ['Integrations', 'SDK']);
  assert.deepEqual(withoutHiddenLinks(nav)[0].links, [{ url: '/integrations/joomla' }]);
});
