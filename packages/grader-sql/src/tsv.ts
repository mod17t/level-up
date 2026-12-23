import type { ResultSet } from './types.ts';

const ESCAPES: Record<string, string> = { '0': '\0', b: '\b', n: '\n', r: '\r', t: '\t', '\\': '\\', Z: '\x1a' };

/** Analyse la sortie `mysql --batch` : en-tête puis lignes séparées par des tabulations. */
export function parseBatchOutput(output: string): ResultSet {
  const lines = output.replace(/\n$/, '').split('\n');
  if (lines.length === 0 || (lines.length === 1 && lines[0] === '')) return { columns: [], rows: [] };
  const [header, ...body] = lines;
  const columns = (header as string).split('\t').map(unescape);
  const rows = body.map((line) => line.split('\t').map((v) => (v === 'NULL' ? null : unescape(v))));
  return { columns, rows };
}

function unescape(v: string): string {
  return v.replace(/\\(.)/g, (_, ch: string) => ESCAPES[ch] ?? ch);
}
