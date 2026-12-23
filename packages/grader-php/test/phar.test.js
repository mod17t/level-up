import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

// L'archive PHPUnit est un binaire commité, exécuté en production : toute modification doit être volontaire.
// Pour la reconstruire ou vérifier sa provenance : packages/grader-php/phpunit-src/build-phar.sh (--verify).
test("l'archive PHPUnit commitée correspond à son empreinte SHA-256", async () => {
  const assets = new URL('../assets/', import.meta.url);
  const [expected, name] = (await readFile(new URL('phpunit-10.5.phar.sha256', assets), 'utf8')).trim().split(/\s+\*?/);
  assert.equal(name, 'phpunit-10.5.phar');
  assert.match(expected ?? '', /^[0-9a-f]{64}$/);
  const actual = createHash('sha256')
    .update(await readFile(new URL(name, assets)))
    .digest('hex');
  assert.equal(actual, expected, "L'archive a changé : reconstruis-la avec build-phar.sh, qui met aussi à jour l'empreinte.");
});
