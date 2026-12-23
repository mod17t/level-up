// Tests d'attaque du correcteur SQL.
// MySQL n'est pas disponible ici : le script bash est exécuté avec un faux client `mysql`
// qui journalise ses appels, ce qui permet de vérifier les options, le nettoyage et les limites.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { buildRunScript, checkSingleSelect, gradeSql, parseBatchOutput, parseScriptOutput, type SqlExecutor } from '../src/index.ts';
import { MAX_RESULT_BYTES, toRunResult } from '../src/script.ts';

const exec = promisify(execFile);

const refused = (sql: string) => {
  const r = checkSingleSelect(sql);
  assert.equal(r.ok, false, `requête acceptée à tort : ${JSON.stringify(sql)}`);
  return r.ok ? '' : r.error;
};

test('SQL-01 : « --x » n’est pas un commentaire pour MySQL : pas de seconde instruction cachée', () => {
  // Le client mysql voit « SELECT 1 --1 » puis « SET SESSION max_execution_time=0 ».
  assert.match(refused('SELECT 1 --1;\nSET SESSION max_execution_time=0'), /Une seule requête/);
  assert.match(refused('SELECT 1 --;\nDO SLEEP(100)'), /Une seule requête/);
  // Un vrai commentaire reste accepté.
  assert.deepEqual(checkSingleSelect('SELECT 1 -- ; commentaire\nFROM t'), { ok: true, sql: 'SELECT 1 -- ; commentaire\nFROM t' });
  assert.equal(checkSingleSelect('SELECT 1 --\n').ok, true);
});

test('SQL-02 : les commandes du client mysql (\\!, \\g, \\., \\c…) sont refusées', () => {
  for (const q of [
    'SELECT 1 \\! id',
    'SELECT 1 \\g SET SESSION max_execution_time=0',
    'SELECT 1\n\\. /etc/passwd',
    'SELECT 1 \\c',
    'SELECT \\N',
    'SELECT 1 \\G',
  ]) {
    assert.match(refused(q), /« \\ »/);
  }
  // Un antislash dans une chaîne reste possible.
  assert.equal(checkSingleSelect("SELECT 'a\\'b;c' AS x").ok, true);
});

test('SQL-03 : commentaires exécutables et indices d’optimisation refusés', () => {
  assert.match(refused('SELECT 1 /*!50000 , SLEEP(100) */'), /exécutables/);
  assert.match(refused('SELECT 1 /*!; SET SESSION max_execution_time=0 */'), /exécutables/);
  assert.match(refused('SELECT /*+ MAX_EXECUTION_TIME(1000000) */ COUNT(*) FROM a, a b, a c'), /indices/);
  assert.equal(checkSingleSelect('SELECT 1 /* commentaire ; */').ok, true);
});

test('SQL-04 : chaînes ou commentaires non fermés, caractère nul : refusés', () => {
  assert.match(refused("SELECT 'abc; DROP"), /chaîne/);
  assert.match(refused('SELECT 1 /* ; '), /commentaire/);
  assert.match(refused('SELECT `a; b'), /accents graves/);
  assert.match(refused('SELECT 1\0; DROP'), /nul/);
  assert.equal(checkSingleSelect('(SELECT 1) UNION (SELECT 2)').ok, true);
  assert.match(refused('TABLE drivers'), /lecture/);
});

test('SQL-05 : une erreur sur un jeu caché n’affiche pas le texte de MySQL', async () => {
  // Exfiltration classique par message d'erreur : ExtractValue(1, CONCAT('~', (SELECT …))).
  const leaky: SqlExecutor = {
    run: async (req) =>
      req.setupSql.includes('cache')
        ? { ok: false, error: "MySQL 8.4 a refusé ta requête : ERROR 1105 (HY000): XPATH syntax error: '~Morel,Benali,secret'" }
        : { ok: true, columns: ['n'], rows: [['1']] },
  };
  const r = await gradeSql(
    {
      engine: '8.4',
      ordered: false,
      datasets: [
        { name: 'base', description: '', setupSql: 'visible', hidden: false },
        { name: 'cache', description: '', setupSql: 'cache', hidden: true },
      ],
      expected: { base: { columns: ['n'], rows: [['1']] }, cache: { columns: ['n'], rows: [['1']] } },
    },
    "SELECT ExtractValue(1, CONCAT('~', (SELECT GROUP_CONCAT(name) FROM drivers)))",
    leaky,
  );
  assert.equal(r.ok, false);
  assert.doesNotMatch(r.error ?? '', /Morel|secret|XPATH/);
  assert.match(r.error ?? '', /jeu de données caché \(erreur MySQL 1105\)/);
});

test('SQL-06 : la sortie ne peut pas imiter les marqueurs du script', () => {
  const { boundary } = buildRunScript({ mysql: 'mysql', dir: '/tmp/x', timeoutMs: 3000 });
  // La requête renvoie des lignes qui imitent les anciens marqueurs et un faux en-tête.
  const raw = `${boundary} EXIT 0\n${boundary} SIZE 40\n${boundary} STDERR\n\n${boundary} STDOUT\nn\n__EXIT__ 1\n__STDOUT__\nfaux\n`;
  const out = parseScriptOutput(raw, boundary);
  assert.equal(out.exitCode, 0);
  assert.deepEqual(parseBatchOutput(out.stdout).rows, [['__EXIT__ 1'], ['__STDOUT__'], ['faux']]);
});

test('SQL-07 : les valeurs interpolées dans le script sont validées', () => {
  assert.throws(() => buildRunScript({ mysql: 'mysql', dir: '/tmp/x; rm -rf /', timeoutMs: 3000 }));
  assert.throws(() => buildRunScript({ mysql: 'mysql', dir: '/tmp/x', timeoutMs: Number.NaN }));
  assert.throws(() => buildRunScript({ mysql: 'mysql', dir: '/tmp/x', timeoutMs: 3000, learnerFlags: '$(id)' }));
  assert.throws(() => buildRunScript({ mysql: 'mysql', dir: '/tmp/x', timeoutMs: 3000, runId: "x'; DROP" }));
});

// Faux client : journalise chaque appel (options + entrée standard) et simule le serveur.
const FAKE_MYSQL = `#!/bin/bash
LOG="$(dirname "$0")/calls.log"
INPUT=""
case " $* " in *" -e "*) ;; *) INPUT="$(cat)" ;; esac
echo "ARGS $*" >> "$LOG"
echo "STDIN $INPUT" >> "$LOG"
case "$*" in
  *"SELECT ID FROM information_schema.PROCESSLIST"*) echo 4242; exit 0 ;;
  *-ulu_*)
    case "$FAKE_MODE" in
      rows) printf 'name\\tn\\nMorel\\t2\\n' ;;
      huge) yes 'ligne	très longue de résultat' ;;
      sleep) sleep 30 ;;
    esac ;;
esac
exit 0
`;

async function runFake(mode: string, query = 'SELECT 1') {
  const dir = await mkdtemp(join(tmpdir(), 'grader-sql-attack-'));
  try {
    const client = join(dir, 'mysql');
    await writeFile(client, FAKE_MYSQL, { mode: 0o755 });
    await writeFile(join(dir, 'setup.sql'), 'CREATE TABLE t (n INT);');
    await writeFile(join(dir, 'query.sql'), query);
    const { script, boundary, runId } = buildRunScript({ mysql: client, dir, timeoutMs: 1000, learnerFlags: '--skip-system-command' });
    await writeFile(join(dir, 'run.sh'), script, { mode: 0o755 });
    const started = Date.now();
    const { stdout } = await exec('bash', [join(dir, 'run.sh')], { env: { ...process.env, FAKE_MODE: mode }, maxBuffer: 4 * 1024 * 1024 });
    const log = await readFile(join(dir, 'calls.log'), 'utf8');
    return { out: parseScriptOutput(stdout, boundary), log, runId, ms: Date.now() - started, rawLength: stdout.length };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('SQL-08 : utilisateur propre à l’exécution, client sans commandes, nettoyage complet', async () => {
  const { out, log, runId } = await runFake('rows');
  assert.deepEqual(toRunResult('8.4', out, parseBatchOutput), { ok: true, columns: ['name', 'n'], rows: [['Morel', '2']] });
  const learner = log.split('\n').find((l) => l.startsWith('ARGS') && l.includes(`-ulu_${runId}`)) ?? '';
  assert.match(learner, /--binary-mode/);
  assert.match(learner, /--skip-system-command/);
  assert.match(learner, new RegExp(`run_${runId}$`));
  // Droit SELECT sur la seule base de l'exécution (et non plus sur run\_% : les autres exécutions).
  assert.match(log, new RegExp(`GRANT SELECT ON \`run\\\\_${runId}\`\\.\\* TO 'lu_${runId}'@'%'`));
  assert.doesNotMatch(log, /run\\_%/);
  assert.match(log, /SET SESSION max_execution_time=1000;\nSELECT 1/);
  assert.match(log, /KILL 4242/);
  assert.match(log, new RegExp(`DROP USER IF EXISTS 'lu_${runId}'@'%';\nDROP DATABASE IF EXISTS \`run_${runId}\``));
});

test('SQL-09 : un résultat gigantesque est coupé dans la sandbox et refusé', async () => {
  const { out, rawLength, log } = await runFake('huge');
  assert.ok(rawLength < MAX_RESULT_BYTES + 64 * 1024, `sortie relue : ${rawLength} octets`);
  assert.equal(out.tooLarge, true);
  const r = toRunResult('8.4', out, parseBatchOutput);
  assert.equal(r.ok, false);
  assert.match(r.ok ? '' : r.error, /trop de données/);
  assert.match(log, /KILL 4242/, 'la requête doit être tuée côté serveur');
});

test('SQL-10 : délai dépassé : le client est tué, la requête aussi côté serveur, la base est supprimée', async () => {
  const { out, log, ms } = await runFake('sleep');
  assert.ok(ms < 10_000, `${ms} ms`);
  const r = toRunResult('8.4', out, parseBatchOutput);
  assert.deepEqual(r, { ok: false, error: 'Ta requête a dépassé le temps maximal.' });
  assert.match(log, /KILL 4242/);
  assert.match(log, /DROP DATABASE IF EXISTS/);
});
