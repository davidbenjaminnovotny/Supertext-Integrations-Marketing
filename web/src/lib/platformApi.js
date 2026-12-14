/**
 * Integrations on Supertext's platform API (API v2). Their "Getting started" box links to
 * platform.supertext.com (sign-up, Settings → Integrations → API keys) instead of, or as well as,
 * supertext.com → Integrations → API, which gives Classic API (v1) keys only.
 */

/** API v2 only: the platform's links replace the Classic API's. */
export const PLATFORM_ONLY = new Set(['drupal-v2', 'xperience-by-kentico']);

/** Classic API by default, the platform API as an option (*Classic API* off): both links. */
export const PLATFORM_OPTION = new Set(['craft-cms', 'hubspot', 'wordpress-polylang', 'wordpress-wpml']);
