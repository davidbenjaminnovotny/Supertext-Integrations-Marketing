'use strict';

/**
 * API tokens whose keys come from environment variables, so the services that use
 * them (the website, Supertext Admin, the Supertext workspace) share one value with
 * the CMS and nobody copies a key out of the admin screen. On every start each
 * token gets the key from its variable and any permission added since.
 */

/** Content types the front end reads with its API token (read only). */
const PUBLIC_READ = ['page', 'integration', 'service-plan', 'global', 'github-release', 'roadmap-item', 'article', 'interface-text'];

const WORKSPACE = 'api::workspace-integration.workspace-integration';

const TOKENS = [
  {
    name: 'web',
    variable: 'STRAPI_API_TOKEN',
    description: 'Read-only token of the website (STRAPI_API_TOKEN)',
    permissions: (single) =>
      PUBLIC_READ.flatMap((name) =>
        single(name) ? [`api::${name}.${name}.find`] : [`api::${name}.${name}.find`, `api::${name}.${name}.findOne`]
      ),
    // Without it the website shows nothing, so a missing key is worth a warning.
    warnWhenMissing: 'the website cannot read content',
  },
  {
    name: 'neo-admin',
    variable: 'NEO_ADMIN_STRAPI_TOKEN',
    description: 'Supertext Admin: creates and renames workspace integrations (NEO_ADMIN_STRAPI_TOKEN)',
    // No delete: what editors wrote stays when an integration is removed in Admin.
    permissions: () => [`${WORKSPACE}.find`, `${WORKSPACE}.findOne`, `${WORKSPACE}.create`, `${WORKSPACE}.update`],
  },
  {
    name: 'neo-platform',
    variable: 'NEO_PLATFORM_STRAPI_TOKEN',
    description: 'Supertext workspace: reads workspace integrations (NEO_PLATFORM_STRAPI_TOKEN)',
    permissions: () => [`${WORKSPACE}.find`, `${WORKSPACE}.findOne`],
  },
];

async function ensureToken(strapi, token, env = process.env) {
  const key = env[token.variable];
  if (!key) {
    if (token.warnWhenMissing) strapi.log.warn(`[setup] ${token.variable} is not set: ${token.warnWhenMissing}`);
    else strapi.log.info(`[setup] ${token.variable} is not set: no "${token.name}" API token`);
    return;
  }
  const tokens = strapi.service('admin::api-token');
  const accessKey = tokens.hash(key);
  const single = (name) => strapi.contentType(`api::${name}.${name}`).kind === 'singleType';
  const permissions = token.permissions(single);
  const existing = await strapi.db.query('admin::api-token').findOne({ where: { name: token.name } });
  if (!existing) {
    const created = await tokens.create({
      name: token.name, description: token.description, type: 'custom', lifespan: null, permissions,
    });
    await strapi.db.query('admin::api-token').update({ where: { id: created.id }, data: { accessKey, encryptedKey: null } });
    strapi.log.info(`[setup] Created the "${token.name}" API token from ${token.variable}`);
    return;
  }
  if (existing.accessKey !== accessKey) {
    await strapi.db.query('admin::api-token').update({ where: { id: existing.id }, data: { accessKey, encryptedKey: null } });
    strapi.log.info(`[setup] Updated the "${token.name}" API token to the current ${token.variable}`);
  }
  // Content types added later: the token gets their permissions too.
  const current = await tokens.getById(existing.id);
  const granted = new Set((current?.permissions || []).map((p) => p.action || p));
  if (permissions.some((p) => !granted.has(p))) {
    await tokens.update(existing.id, { permissions: [...new Set([...granted, ...permissions])] });
    strapi.log.info(`[setup] Gave the "${token.name}" API token its new permissions`);
  }
}

async function ensureTokens(strapi, env = process.env) {
  for (const token of TOKENS) {
    try {
      await ensureToken(strapi, token, env);
    } catch (error) {
      strapi.log.error(`[setup] "${token.name}" API token failed: ${error.message}`);
    }
  }
}

module.exports = { ensureTokens, ensureToken, TOKENS, PUBLIC_READ };
