import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { Engine, SqlExecutor, SqlRunRequest, SqlRunResult } from '../types.ts';
import { buildRunScript, parseScriptOutput, toRunResult } from '../script.ts';
import { parseBatchOutput } from '../tsv.ts';

const run = promisify(execFile);

/**
 * Exécute les requêtes sur des serveurs MySQL joignables en TCP, avec le client `mysql` local.
 * Utilisé en CI (services MySQL 5.7 et 8.4 de GitHub Actions) et en développement.
 */
export class LocalCliExecutor implements SqlExecutor {
  private readonly endpoints: Record<Engine, { host: string; port: number }>;
  private readonly client: string;

  constructor(opts: { endpoints: Record<Engine, { host: string; port: number }>; client?: string }) {
    this.endpoints = opts.endpoints;
    this.client = opts.client ?? 'mysql';
  }

  async run(req: SqlRunRequest): Promise<SqlRunResult> {
    const dir = await mkdtemp(join(tmpdir(), 'level-up-sql-'));
    try {
      const { host, port } = this.endpoints[req.engine];
      // Ces valeurs viennent de la configuration du serveur, mais sont interpolées dans un script bash.
      if (!/^[A-Za-z0-9.:-]+$/.test(host) || !Number.isInteger(port)) throw new Error(`Adresse MySQL invalide : ${host}:${port}`);
      if (!/^[A-Za-z0-9._/-]+$/.test(this.client)) throw new Error(`Client mysql invalide : ${this.client}`);
      await writeFile(join(dir, 'setup.sql'), req.setupSql);
      await writeFile(join(dir, 'query.sql'), req.query);
      const { script, boundary } = buildRunScript({
        mysql: `${this.client} -h${host} -P${port} --protocol=TCP`,
        dir,
        timeoutMs: req.timeoutMs ?? 3000,
      });
      await writeFile(join(dir, 'run.sh'), script, { mode: 0o755 });
      const { stdout } = await run('bash', [join(dir, 'run.sh')], { maxBuffer: 4 * 1024 * 1024, timeout: 30_000 });
      return toRunResult(req.engine, parseScriptOutput(stdout, boundary), parseBatchOutput);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
}
