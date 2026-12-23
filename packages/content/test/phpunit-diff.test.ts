import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePhpUnitFailure } from '../src/phpunit-diff.ts';

test('différence de tableaux : attendu et obtenu reconstitués, message pédagogique conservé', () => {
  const r = parsePhpUnitFailure(
    "Les 3 premières.\nFailed asserting that two arrays are identical.\n--- Expected\n+++ Actual\n@@ @@\n Array &0 [\n-    'A' => 2,\n+    'B' => 2,\n     'C' => 1,\n ]",
  );
  assert.equal(r.message, 'Les 3 premières.');
  assert.deepEqual(r.comparison, { expected: "Array [\n    'A' => 2,\n    'C' => 1,\n]", actual: "Array [\n    'B' => 2,\n    'C' => 1,\n]" });
});

test('valeurs simples et booléens', () => {
  assert.deepEqual(parsePhpUnitFailure('Failed asserting that 3 matches expected 5.').comparison, { expected: '5', actual: '3' });
  assert.deepEqual(parsePhpUnitFailure("Total faux.\nFailed asserting that 'x' is identical to 'y'.").comparison, { expected: "'y'", actual: "'x'" });
  assert.deepEqual(parsePhpUnitFailure('Failed asserting that false is true.').comparison, { expected: 'true', actual: 'false' });
});

test('plusieurs blocs : signalé comme extrait ; message inconnu : laissé tel quel', () => {
  const r = parsePhpUnitFailure('Failed asserting that two strings are identical.\n--- Expected\n+++ Actual\n@@ @@\n-a\n+b\n@@ @@\n-c\n+d');
  assert.equal(r.comparison?.partial, true);
  assert.deepEqual(parsePhpUnitFailure('Une exception est survenue.'), { message: 'Une exception est survenue.' });
});
