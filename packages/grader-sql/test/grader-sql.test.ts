import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkSingleSelect,
  splitStatements,
  parseBatchOutput,
  parseScriptOutput,
  compareResults,
  gradeSql,
  type SqlExecutor,
  type ResultSet,
} from '../src/index.ts';

test('une seule requête de lecture est acceptée', () => {
  assert.deepEqual(checkSingleSelect('SELECT 1;'), { ok: true, sql: 'SELECT 1' });
  assert.equal(checkSingleSelect("SELECT ';' AS x").ok, true);
  assert.equal(checkSingleSelect('WITH t AS (SELECT 1) SELECT * FROM t').ok, true);
  assert.deepEqual(checkSingleSelect('SELECT 1; DROP TABLE drivers;'), {
    ok: false,
    error: 'Une seule requête est attendue, tu en as écrit 2.',
  });
  assert.equal(checkSingleSelect('DELETE FROM drivers').ok, false);
  assert.equal(checkSingleSelect('  -- rien\n ').ok, false);
});

test('le découpage ignore les points-virgules dans les chaînes et commentaires', () => {
  assert.deepEqual(splitStatements("SELECT 'a;b'; -- c;d\nSELECT `x;y` FROM t /* ; */"), ["SELECT 'a;b'", '-- c;d\nSELECT `x;y` FROM t /* ; */']);
});

test('analyse la sortie batch de mysql (NULL et caractères échappés)', () => {
  assert.deepEqual(parseBatchOutput('name\tnote\nMorel\tNULL\nA\\tB\tx\\ny\n'), {
    columns: ['name', 'note'],
    rows: [
      ['Morel', null],
      ['A\tB', 'x\ny'],
    ],
  });
});

test('lit la sortie du script et ses cas d’erreur', () => {
  const B = '__LVLUP_0123456789abcdef__';
  assert.deepEqual(parseScriptOutput(`${B} EXIT 0\n${B} SIZE 4\n${B} STDERR\n\n${B} STDOUT\na\n1\n`, B), {
    exitCode: 0,
    stderr: '',
    stdout: 'a\n1\n',
  });
  assert.equal(parseScriptOutput(`${B} SETUP_FAILED\nERROR 1146`, B).setupError, 'ERROR 1146');
});

const expected: ResultSet = {
  columns: ['name', 'unpaid_count', 'unpaid_total'],
  rows: [
    ['Morel', '2', '225.00'],
    ['Benali', '0', '0.00'],
    ['Garnier', '0', '0.00'],
  ],
};
const opts = { ordered: true, hidden: false, dataset: 'base', description: 'Trois conducteurs' };

test('accepte un résultat identique, à la mise en forme des nombres près', () => {
  const actual = {
    ...expected,
    rows: [
      ['Morel', '2', '225'],
      ['Benali', '0', '0'],
      ['Garnier', '0', '0.0'],
    ],
  };
  assert.equal(compareResults(expected, actual, opts).passed, true);
});

test('dit combien de lignes manquent et lesquelles, sans donner la correction', () => {
  const actual = { ...expected, rows: [['Morel', '2', '225.00']] };
  const r = compareResults(expected, actual, opts);
  assert.equal(r.passed, false);
  assert.equal(r.message, 'Ta requête renvoie 1 ligne, on en attend 3.');
  assert.deepEqual(r.missingRows, [
    ['Benali', '0', '0.00'],
    ['Garnier', '0', '0.00'],
  ]);
});

test('un jeu caché ne montre ni les lignes, ni leur nombre, ni le nombre de lignes fausses', () => {
  const hidden = { ...opts, hidden: true };
  const generic = 'Ta requête ne renvoie pas le résultat attendu sur ce jeu caché.';
  const fewer = compareResults(expected, { ...expected, rows: [['Morel', '2', '225.00']] }, hidden);
  assert.equal(fewer.missingRows, undefined);
  assert.equal(fewer.message, generic);
  const oneWrong = compareResults(
    expected,
    {
      ...expected,
      rows: [
        ['Morel', '2', '225.00'],
        ['Benali', '0', '0.00'],
        ['Garnier', '1', '0.00'],
      ],
    },
    hidden,
  );
  assert.equal(oneWrong.message, generic);
  assert.equal(compareResults(expected, { ...expected, rows: [] }, hidden).message, generic);
  assert.equal(compareResults(expected, { columns: [], rows: [] }, hidden).message, generic);
  // Sur un jeu visible, le détail reste.
  assert.match(
    compareResults(
      expected,
      {
        ...expected,
        rows: [
          ['Morel', '2', '225.00'],
          ['Benali', '0', '0.00'],
          ['Garnier', '1', '0.00'],
        ],
      },
      opts,
    ).message ?? '',
    /1 ligne ne correspond pas/,
  );
});

test('un résultat vide : « aucune ligne », pas « 0 () colonnes »', () => {
  assert.equal(compareResults(expected, { columns: [], rows: [] }, opts).message, 'Ta requête ne renvoie aucune ligne.');
  assert.equal(compareResults(expected, { ...expected, rows: [] }, opts).message, 'Ta requête ne renvoie aucune ligne.');
});

test('signale un mauvais ordre et de mauvaises colonnes', () => {
  const reversed = { ...expected, rows: [...expected.rows].reverse() };
  assert.equal(compareResults(expected, reversed, opts).message, 'Les bonnes lignes sont là, mais pas dans le bon ordre.');
  assert.equal(compareResults(expected, reversed, { ...opts, ordered: false }).passed, true);
  assert.match(compareResults(expected, { columns: ['name'], rows: [] }, opts).message ?? '', /On attend 3 colonne/);
});

test('gradeSql s’arrête sur la première erreur du moteur', async () => {
  const failing: SqlExecutor = { run: async () => ({ ok: false, error: 'MySQL 5.7 a refusé ta requête : syntaxe' }) };
  const spec = {
    engine: '5.7' as const,
    ordered: true,
    datasets: [{ name: 'base', description: '', setupSql: '', hidden: false }],
    expected: { base: expected },
  };
  const r = await gradeSql(spec, 'WITH t AS (SELECT 1) SELECT * FROM t', failing);
  assert.equal(r.ok, false);
  assert.equal(r.error, 'MySQL 5.7 a refusé ta requête : syntaxe');
  const passing: SqlExecutor = { run: async () => ({ ok: true, ...expected }) };
  const ok = await gradeSql(spec, 'SELECT 1', passing);
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.preview, expected);
});

test('jeu visible échoué : la requête et l’attendu sont renvoyés ; jeu caché : jamais', async () => {
  const wrong: SqlExecutor = { run: async () => ({ ok: true, columns: expected.columns, rows: [] }) };
  const spec = (hidden: boolean) => ({
    engine: '5.7' as const,
    ordered: true,
    datasets: [{ name: 'base', description: 'Base', setupSql: '', hidden }],
    expected: { base: expected },
  });
  const visible = await gradeSql(spec(false), 'SELECT 1', wrong);
  assert.deepEqual(visible.checks[0]?.expected, expected);
  assert.deepEqual(visible.checks[0]?.actual, { columns: expected.columns, rows: [] });
  const hidden = await gradeSql(
    {
      ...spec(true),
      datasets: [...spec(false).datasets, { name: 'cache', description: 'Caché', setupSql: '', hidden: true }],
      expected: { base: expected, cache: expected },
    },
    'SELECT 1',
    wrong,
  );
  assert.equal(hidden.checks[1]?.expected, undefined);
  assert.equal(hidden.checks[1]?.actual, undefined);
});
