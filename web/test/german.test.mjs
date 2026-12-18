import { test } from 'node:test';
import assert from 'node:assert/strict';
import { germanyContent, toGermany } from '../src/lib/german.js';

test('Swiss German → German for Germany: ß, quotation marks, Swiss words', () => {
  assert.equal(toGermany('Ausserdem schliesst die grosse Übersicht standardmässig alle Fussnoten ein.'), 'Außerdem schließt die große Übersicht standardmäßig alle Fußnoten ein.');
  assert.equal(toGermany('Klicken Sie auf «Übersetzen».'), 'Klicken Sie auf „Übersetzen“.');
  assert.equal(toGermany('Antwort innert 24 Stunden, keine Personendaten.'), 'Antwort innerhalb von 24 Stunden, keine personenbezogenen Daten.');
  assert.equal(toGermany('Das heisst: die grösste Datei.'), 'Das heißt: die größte Datei.');
});

test('words with ss in Germany too, and words that only look alike, stay', () => {
  const same = 'Lassen Sie den Schlüssel, die Massenaktion und das Passwort, dass es passt; Preisschild, Beweissicherung, Adresse, Wissen, WordPress.';
  assert.equal(toGermany(same), same);
});

test('code, links, addresses, placeholders and quoted examples are left alone', () => {
  assert.equal(toGermany('Siehe [die grosse Liste](/de/strasse-gross) und `grosse_datei`.'), 'Siehe [die große Liste](/de/strasse-gross) und `grosse_datei`.');
  assert.equal(toGermany('{grosse} Dateien: https://example.com/grosse'), '{grosse} Dateien: https://example.com/grosse');
  assert.equal(toGermany('«Strasse» statt «Straße»'), '„Strasse“ statt „Straße“');
  assert.equal(toGermany(''), '');
  assert.equal(toGermany(null), null);
});

test('a CMS response: texts change, identifiers, addresses and files do not', () => {
  const entry = {
    slug: 'grosse-strasse', title: 'Grosse Dateien', url: '/de/grosse', category: 'gross', __component: 'blocks.gross', documentId: 'grossabc',
    logo: { name: 'gross.png', url: '/uploads/gross.png', mime: 'image/png', alternativeText: 'Grosse Übersicht', caption: null },
    blocks: [{ heading: 'Ausserdem', links: [{ label: 'Grösse wählen', url: 'https://example.com/grosse' }] }],
    count: 3, flag: true, empty: null,
  };
  assert.deepEqual(germanyContent(entry), {
    slug: 'grosse-strasse', title: 'Große Dateien', url: '/de/grosse', category: 'gross', __component: 'blocks.gross', documentId: 'grossabc',
    logo: { name: 'gross.png', url: '/uploads/gross.png', mime: 'image/png', alternativeText: 'Große Übersicht', caption: null },
    blocks: [{ heading: 'Außerdem', links: [{ label: 'Größe wählen', url: 'https://example.com/grosse' }] }],
    count: 3, flag: true, empty: null,
  });
});
