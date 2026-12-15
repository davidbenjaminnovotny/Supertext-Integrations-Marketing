const { test } = require('node:test');
const assert = require('node:assert/strict');
const schema = require('../src/api/workspace-integration/content-types/workspace-integration/schema.json');
const { TOKENS, ensureToken } = require('../src/api-tokens');

const UID = 'api::workspace-integration.workspace-integration';

test('workspace integration: Admin owns the key fields, editors the translated texts', () => {
  const a = schema.attributes;
  const localized = (name) => a[name].pluginOptions.i18n.localized;
  // The same in every language: what Admin writes and the screenshots.
  for (const name of ['adminId', 'name', 'environment', 'screenshots']) assert.equal(localized(name), false, name);
  for (const name of ['tagline', 'buttonLabel', 'howItWorks', 'featuresTitle', 'features', 'faqTitle', 'faq']) {
    assert.equal(localized(name), true, name);
  }
  assert.equal(a.adminId.unique, true);
  assert.equal(a.adminId.pluginOptions['content-manager'].visible, false);
  assert.equal(a.features.component, 'shared.feature-line');
  assert.equal(a.faq.component, 'shared.faq-item');
  assert.equal(schema.options.draftAndPublish, true);
});

test('Admin may create and rename workspace integrations but not delete them; the workspace only reads', () => {
  const byName = Object.fromEntries(TOKENS.map((t) => [t.name, t]));
  assert.deepEqual(byName['neo-admin'].permissions(), [`${UID}.find`, `${UID}.findOne`, `${UID}.create`, `${UID}.update`]);
  assert.deepEqual(byName['neo-platform'].permissions(), [`${UID}.find`, `${UID}.findOne`]);
  assert.equal(byName['neo-admin'].variable, 'NEO_ADMIN_STRAPI_TOKEN');
  assert.equal(byName['neo-platform'].variable, 'NEO_PLATFORM_STRAPI_TOKEN');
  // The website's token doesn't see the workspace pages.
  assert.ok(!byName.web.permissions(() => false).some((p) => p.startsWith(UID)));
});

function fakeStrapi(existing) {
  const calls = { created: [], updated: [], permissions: [] };
  const strapi = {
    log: { info() {}, warn() {}, error() {} },
    contentType: () => ({ kind: 'collectionType' }),
    service: () => ({
      hash: (key) => `hash:${key}`,
      create: async (data) => { calls.created.push(data); return { id: 7 }; },
      getById: async () => ({ permissions: existing?.permissions || [] }),
      update: async (id, data) => { calls.permissions.push(data.permissions); },
    }),
    db: {
      query: () => ({
        findOne: async () => existing,
        update: async ({ data }) => { calls.updated.push(data); },
      }),
    },
  };
  return { strapi, calls };
}

test('a token is created from its variable, and its key and permissions follow later changes', async () => {
  const admin = TOKENS.find((t) => t.name === 'neo-admin');

  const fresh = fakeStrapi(null);
  await ensureToken(fresh.strapi, admin, { NEO_ADMIN_STRAPI_TOKEN: 'k1' });
  assert.equal(fresh.calls.created[0].name, 'neo-admin');
  assert.equal(fresh.calls.created[0].type, 'custom');
  assert.deepEqual(fresh.calls.updated, [{ accessKey: 'hash:k1', encryptedKey: null }]);

  const stale = fakeStrapi({ id: 7, accessKey: 'hash:old', permissions: [`${UID}.find`] });
  await ensureToken(stale.strapi, admin, { NEO_ADMIN_STRAPI_TOKEN: 'k2' });
  assert.deepEqual(stale.calls.updated, [{ accessKey: 'hash:k2', encryptedKey: null }]);
  assert.deepEqual(stale.calls.permissions[0].sort(), admin.permissions().sort());

  const missing = fakeStrapi(null);
  await ensureToken(missing.strapi, admin, {});
  assert.equal(missing.calls.created.length, 0);
});
