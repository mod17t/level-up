// Outils communs aux vérificateurs de l'Atelier IA (parties A et B) : résultats, secrets en clair, JSON.

export interface FileCheck {
  status: 'ok' | 'warn' | 'fail';
  label: string;
  detail?: string;
}

export const ok = (label: string, detail?: string): FileCheck => ({ status: 'ok', label, ...(detail ? { detail } : {}) });
export const warn = (label: string, detail?: string): FileCheck => ({ status: 'warn', label, ...(detail ? { detail } : {}) });
export const fail = (label: string, detail?: string): FileCheck => ({ status: 'fail', label, ...(detail ? { detail } : {}) });

export const MAX_FILE = 20_000;

// ── Secrets ────────────────────────────────────────────────────────────────────────────────────────────

const SECRET_PATTERNS: [RegExp, string][] = [
  [/sk-ant-[A-Za-z0-9_-]{10,}/, 'clé d’API Anthropic'],
  [/\bsk-[A-Za-z0-9]{20,}/, 'clé d’API'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'clé d’accès AWS'],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'jeton GitHub'],
  [/\bglpat-[A-Za-z0-9_-]{20,}/, 'jeton GitLab'],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, 'jeton Slack'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'clé privée'],
  [/\b(password|passwd|mot_de_passe|secret|api_key|apikey|token)\s*[:=]\s*["']?[^\s"'$<{][^\s"']{7,}/i, 'mot de passe ou jeton en clair'],
];

export function secretCheck(text: string): FileCheck {
  for (const [re, what] of SECRET_PATTERNS) {
    const m = re.exec(text);
    if (m) {
      const line = text.slice(0, m.index).split('\n').length;
      return fail('Aucun secret en clair', `Ligne ${line} : ressemble à un(e) ${what}. Tout ce qui est dans ce fichier est lu par le modèle et souvent commité : utilise une variable d’environnement.`);
    }
  }
  return ok('Aucun secret en clair');
}

export function parseJson(text: string): { value?: unknown; error?: string } {
  try {
    return { value: JSON.parse(text) };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const lineCount = (text: string) => text.split('\n').length;
export const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
