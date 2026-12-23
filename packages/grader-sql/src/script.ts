import { randomBytes } from 'node:crypto';
import type { Engine } from './types.ts';

/** Taille maximale de la sortie relue (résultat de la requête). Au-delà, la requête est refusée. */
export const MAX_RESULT_BYTES = 1024 * 1024;
const MAX_STDERR_BYTES = 4000;

export interface RunScript {
  script: string;
  /** Marqueur aléatoire qui délimite les sections de la sortie (le résultat ne peut pas l'imiter). */
  boundary: string;
  /** Identifiant de l'exécution : base `run_<id>`, utilisateur `lu_<id>`. */
  runId: string;
}

/**
 * Script bash d'une exécution : crée une base temporaire et un utilisateur qui n'a que le droit
 * SELECT sur cette base, charge le jeu de données en administrateur, exécute la requête avec cet
 * utilisateur, puis coupe ses connexions et supprime l'utilisateur et la base.
 * `mysql` est la commande de connexion (client + options de connexion) pour le moteur visé ;
 * `learnerFlags` s'ajoute aux options du client pour la requête de l'apprenant.
 */
export function buildRunScript(opts: {
  mysql: string;
  dir: string;
  timeoutMs: number;
  ensureEngine?: string;
  learnerFlags?: string;
  runId?: string;
  boundary?: string;
}): RunScript {
  const { mysql, dir, ensureEngine = '', learnerFlags = '' } = opts;
  const runId = opts.runId ?? randomBytes(8).toString('hex');
  const boundary = opts.boundary ?? `__LVLUP_${randomBytes(12).toString('hex')}__`;
  // Toutes les valeurs interpolées sont validées : le script ne doit jamais dépendre d'une entrée libre.
  if (!/^[a-f0-9]{8,24}$/.test(runId)) throw new Error('Identifiant d’exécution invalide.');
  if (!/^__LVLUP_[a-f0-9]{8,64}__$/.test(boundary)) throw new Error('Marqueur invalide.');
  if (!/^[A-Za-z0-9 =_-]*$/.test(learnerFlags)) throw new Error('Options du client invalides.');
  if (!/^\/[A-Za-z0-9._/-]+$/.test(dir)) throw new Error(`Dossier d'exécution invalide : ${dir}`);
  const timeoutMs = Math.round(opts.timeoutMs);
  if (!Number.isFinite(timeoutMs) || timeoutMs < 100 || timeoutMs > 60_000) throw new Error(`Délai invalide : ${opts.timeoutMs}`);
  const seconds = Math.ceil(timeoutMs / 1000) + 2;
  const db = `run_${runId}`;
  const user = `lu_${runId}`;
  const script = `#!/bin/bash
set -u
cd ${dir}
${ensureEngine}
M="${mysql} --default-character-set=utf8mb4"
B=${boundary}
cleanup() {
  # La requête continue côté serveur si le client est tué (délai, sortie trop longue) :
  # on coupe les connexions de l'utilisateur de l'exécution avant de supprimer la base.
  for id in $($M -uroot -N -B -e "SELECT ID FROM information_schema.PROCESSLIST WHERE USER='${user}'" 2>/dev/null); do
    [[ "$id" =~ ^[0-9]+$ ]] && $M -uroot -e "KILL $id" > /dev/null 2>&1
  done
  $M -uroot > /dev/null 2>&1 <<'SQL'
DROP USER IF EXISTS '${user}'@'%';
DROP DATABASE IF EXISTS \`${db}\`;
SQL
}
if ! $M -uroot > admin.err 2>&1 <<'SQL'
CREATE DATABASE \`${db}\` CHARACTER SET utf8mb4;
CREATE USER '${user}'@'%';
GRANT SELECT ON \`${db.replace(/_/g, '\\_')}\`.* TO '${user}'@'%';
SQL
then
  echo "$B ADMIN_FAILED"; head -c ${MAX_STDERR_BYTES} admin.err; cleanup; exit 0
fi
if ! $M -uroot "${db}" < setup.sql > setup.err 2>&1; then
  echo "$B SETUP_FAILED"; head -c ${MAX_STDERR_BYTES} setup.err
  cleanup
  exit 0
fi
# --binary-mode : le client n'interprète plus ses commandes (\\!, \\g, source…) dans la requête.
{ echo "SET SESSION max_execution_time=${timeoutMs};"; cat query.sql; echo; } \\
  | timeout -k 2 ${seconds} $M -u${user} --batch --binary-mode ${learnerFlags} "${db}" 2> err.txt \\
  | head -c ${MAX_RESULT_BYTES + 1} > out.tsv
CODE=\${PIPESTATUS[1]}
cleanup
echo "$B EXIT $CODE"
echo "$B SIZE $(wc -c < out.tsv)"
echo "$B STDERR"; head -c ${MAX_STDERR_BYTES} err.txt; echo
echo "$B STDOUT"; head -c ${MAX_RESULT_BYTES} out.tsv
`;
  return { script, boundary, runId };
}

export interface ScriptOutput {
  exitCode: number;
  stderr: string;
  stdout: string;
  setupError?: string;
  adminError?: string;
  /** Le résultat dépassait MAX_RESULT_BYTES. */
  tooLarge?: boolean;
}

export function parseScriptOutput(raw: string, boundary: string): ScriptOutput {
  const section = (name: string) => {
    const tag = `${boundary} ${name}`;
    const start = raw.indexOf(tag);
    return start === -1 ? undefined : start + tag.length;
  };
  const admin = section('ADMIN_FAILED');
  if (admin !== undefined) return { exitCode: -1, stderr: '', stdout: '', adminError: raw.slice(admin).trim() };
  const setup = section('SETUP_FAILED');
  if (setup !== undefined) return { exitCode: -1, stderr: '', stdout: '', setupError: raw.slice(setup).trim() };
  const exit = section('EXIT');
  const size = section('SIZE');
  const errStart = section('STDERR');
  const outStart = section('STDOUT');
  const exitCode = exit !== undefined ? Number(raw.slice(exit).match(/^ (\d+)/)?.[1] ?? -1) : -1;
  const bytes = size !== undefined ? Number(raw.slice(size).match(/^ (\d+)/)?.[1] ?? 0) : 0;
  return {
    exitCode,
    stderr: errStart !== undefined && outStart !== undefined && outStart > errStart ? raw.slice(errStart, outStart - `${boundary} STDOUT`.length).trim() : '',
    stdout: outStart !== undefined ? raw.slice(outStart + 1) : '',
    ...(bytes > MAX_RESULT_BYTES ? { tooLarge: true } : {}),
  };
}

/** Transforme la sortie du script en résultat ou en message d'erreur lisible. */
export function toRunResult(engine: Engine, out: ScriptOutput, parse: (s: string) => { columns: string[]; rows: (string | null)[][] }) {
  if (out.adminError) return { ok: false as const, error: `Moteur MySQL ${engine} indisponible : ${out.adminError}` };
  if (out.setupError) return { ok: false as const, error: `Le jeu de données n'a pas pu être chargé : ${out.setupError}` };
  if (out.tooLarge) {
    return {
      ok: false as const,
      error: `Ta requête renvoie trop de données (plus de ${MAX_RESULT_BYTES / 1024 / 1024} Mo) : vérifie tes jointures et tes filtres.`,
    };
  }
  if (out.exitCode === 124 || out.exitCode === 137) return { ok: false as const, error: 'Ta requête a dépassé le temps maximal.' };
  if (out.exitCode !== 0) {
    const msg = out.stderr
      .replace(/^mysql: \[Warning\][^\n]*\n?/gm, '')
      .replace(/ at line \d+/, '')
      .trim();
    if (/max_execution_time|maximum statement execution time/i.test(msg)) {
      return { ok: false as const, error: 'Ta requête a dépassé le temps maximal.' };
    }
    return { ok: false as const, error: `MySQL ${engine} a refusé ta requête : ${msg}` };
  }
  return { ok: true as const, ...parse(out.stdout) };
}
