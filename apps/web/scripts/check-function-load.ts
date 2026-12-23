// Charge la fonction Vercel construite comme le fait Vercel : sans require() de modules ESM, que le chargeur de
// Vercel refuse (une dépendance CommonJS qui le fait plante toute l'application au démarrage, sur toutes les pages).
// À lancer après `vite build` ; échoue si le chargement échoue.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const output = resolve(import.meta.dirname, '../.vercel/output/functions');
const func = readdirSync(output).find((d) => d.endsWith('.func'));
if (!func) throw new Error(`Aucune fonction dans ${output} : lance d'abord la construction.`);
const config = JSON.parse(readFileSync(join(output, func, '.vc-config.json'), 'utf8')) as { handler: string };
const handler = join(output, func, config.handler);
if (!existsSync(handler)) throw new Error(`Point d'entrée introuvable : ${handler}`);

try {
  execFileSync(process.execPath, ['--no-experimental-require-module', '--input-type=module', '-e', `await import(${JSON.stringify(handler)});`], {
    cwd: dirname(handler),
    stdio: ['ignore', 'ignore', 'pipe'],
    env: { PATH: process.env.PATH ?? '' },
    timeout: 60_000,
  });
} catch (e) {
  const stderr = String((e as { stderr?: Buffer }).stderr ?? e);
  console.error(
    `La fonction ne se charge pas dans les conditions de Vercel :\n${stderr
      .split('\n')
      .filter((l) => !/^\s+at /.test(l))
      .slice(0, 12)
      .join('\n')}`,
  );
  process.exit(1);
}
console.log(`Fonction ${func} chargée sans require() de module ESM.`);
