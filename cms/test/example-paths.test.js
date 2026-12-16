const { test } = require('node:test');
const assert = require('node:assert/strict');
const { neutralDeChPaths } = require('../src/content-updates');

test('/de-ch/ example paths get example.com, once', () => {
  assert.equal(neutralDeChPaths('its address (`/de-ch/about-us` → `/de-ch/ueber-uns`), if'), 'its address (`example.com/de-ch/about-us` → `example.com/de-ch/ueber-uns`), if');
  assert.equal(neutralDeChPaths('par exemple, /de-ch/about-us devient /de-ch/ueber-uns.'), 'par exemple, example.com/de-ch/about-us devient example.com/de-ch/ueber-uns.');
  const done = 'Address `example.com/de-ch/about-us`';
  assert.equal(neutralDeChPaths(done), done);
  for (const other of ['/de-ch/integrations/webflow', 'https://integrations.supertext.com/de-ch/about-usage', 'www.example.com/de-ch/about-us']) assert.equal(neutralDeChPaths(other), other);
  assert.equal(neutralDeChPaths(null), null);
});
