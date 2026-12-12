import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildSprite } from '../scripts/icon-sprite.mjs';
import { SYSTEM_ICONS } from '../src/lib/system-icons.js';
import { ICON_SPRITE } from '../src/lib/icon-sprite.js';

test('the shared icon file matches lib/system-icons.js (run node scripts/icon-sprite.mjs after changing the icons)', () => {
  const { svg, name } = buildSprite(SYSTEM_ICONS);
  assert.equal(ICON_SPRITE, `/${name}`);
  assert.equal(fs.readFileSync(new URL(`../public/${name}`, import.meta.url), 'utf8'), svg);
  const stale = fs.readdirSync(new URL('../public/', import.meta.url)).filter((f) => /^icons-[0-9a-f]+\.svg$/.test(f) && f !== name);
  assert.deepEqual(stale, [], 'old icon files are removed');
  for (const slug of Object.keys(SYSTEM_ICONS)) assert.ok(svg.includes(`<symbol id="${slug}" viewBox="0 0 24 24">`), slug);
  assert.ok(!/fill=/.test(svg), 'drawn in the text colour the page sets');
});
