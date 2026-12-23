// Vérificateurs de la partie B de l'Atelier IA (au-delà de Claude) : Modelfile d'Ollama, banc d'essai (evals),
// évaluation d'une recherche (rappel, MRR), outils d'un agent maison, batterie d'attaques, jeu d'entraînement.
// Comme pour la partie A : aucune IA, aucun code de l'apprenant exécuté. Tout est relu ou calculé.
import { parse as parseYaml } from 'yaml';
import { fail, isObject, ok, parseJson, plural, secretCheck, warn, type FileCheck } from './atelier-common.ts';

/** Appel simulé d'un outil de l'agent : arguments JSON, acceptés (`allow`) ou refusés (`deny`) par son schéma. */
export interface ToolCallCase {
  tool: string;
  arg?: string;
  expect: 'allow' | 'deny' | 'not-deny';
  why: string;
}

/** JSON si le texte commence par { ou [, YAML sinon. */
function parseData(text: string): { value?: unknown; error?: string } {
  if (/^\s*[[{]/.test(text)) return parseJson(text);
  try {
    return { value: parseYaml(text) as unknown };
  } catch (e) {
    return { error: `YAML invalide : ${(e as Error).message.split('\n')[0]}` };
  }
}

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const pct = (x: number) => `${Math.round(x * 100)} %`;
const list = (items: string[], max = 5) => items.slice(0, max).join(' ; ') + (items.length > max ? ` (et ${items.length - max} autre(s))` : '');

// ── Modelfile (Ollama) ─────────────────────────────────────────────────────────────────────────────────

const INSTRUCTIONS = new Set(['FROM', 'PARAMETER', 'TEMPLATE', 'SYSTEM', 'ADAPTER', 'LICENSE', 'MESSAGE', 'REQUIRES']);
const PARAMS: Record<string, { kind: 'int' | 'float' | 'string'; min?: number; max?: number }> = {
  num_ctx: { kind: 'int', min: 256, max: 1_048_576 },
  temperature: { kind: 'float', min: 0, max: 2 },
  top_p: { kind: 'float', min: 0, max: 1 },
  top_k: { kind: 'int', min: 1, max: 1000 },
  min_p: { kind: 'float', min: 0, max: 1 },
  repeat_penalty: { kind: 'float', min: 0, max: 3 },
  repeat_last_n: { kind: 'int', min: -1, max: 1_048_576 },
  seed: { kind: 'int' },
  num_predict: { kind: 'int', min: -2, max: 1_048_576 },
  stop: { kind: 'string' },
};

interface Instruction {
  name: string;
  value: string;
  line: number;
}

function parseModelfile(text: string): { instructions: Instruction[]; error?: string } {
  const lines = text.split(/\r?\n/);
  const instructions: Instruction[] = [];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]!.trim();
    if (!raw || raw.startsWith('#')) continue;
    const m = /^(\S+)\s*([\s\S]*)$/.exec(raw)!;
    let value = m[2]!.trim();
    const start = i;
    if (value.startsWith('"""')) {
      // Valeur sur plusieurs lignes, entre triples guillemets.
      let body = value.slice(3);
      while (!body.includes('"""')) {
        i++;
        if (i >= lines.length) return { instructions, error: `Ligne ${start + 1} : triples guillemets jamais refermés.` };
        body += '\n' + lines[i];
      }
      value = body.slice(0, body.indexOf('"""')).trim();
    }
    instructions.push({ name: m[1]!.toUpperCase(), value, line: start + 1 });
  }
  return { instructions };
}

export function modelfile(text: string): FileCheck[] {
  const { instructions, error } = parseModelfile(text);
  if (error) return [fail('Syntaxe', error)];
  const checks: FileCheck[] = [];
  const unknown = instructions.filter((x) => !INSTRUCTIONS.has(x.name));
  if (unknown.length) checks.push(warn('Instructions connues', `${list(unknown.map((x) => `ligne ${x.line} : ${x.name}`))} : inconnue(s) de ce vérificateur (le format évolue).`));

  const from = instructions.filter((x) => x.name === 'FROM');
  if (from.length === 0) checks.push(fail('FROM', 'Le modèle de base est obligatoire : « FROM nom:étiquette » ou « FROM ./modele.gguf ».'));
  else if (from.length > 1) checks.push(fail('FROM', `${from.length} lignes FROM : une seule base par modèle.`));
  else {
    const base = from[0]!.value;
    const quant = /(q[2-8](_[a-z0-9]+)*|fp16|f16|bf16|f32)/i.exec(base)?.[0];
    if (/\.gguf$/i.test(base)) checks.push(ok('FROM', `fichier local ${base}${quant ? `, quantification ${quant.toUpperCase()}` : ''}`));
    else if (!base.includes(':')) checks.push(warn('FROM', `« ${base} » sans étiquette : « latest » peut changer d'un jour à l'autre. Fige la taille et la quantification (ex. nom:8b-q4_K_M) pour des mesures reproductibles.`));
    else checks.push(ok('FROM', `${base}${quant ? ` (quantification ${quant.toUpperCase()})` : ''}`));
  }

  const params = instructions.filter((x) => x.name === 'PARAMETER');
  for (const p of params) {
    const [name = '', ...rest] = p.value.split(/\s+/);
    const value = rest.join(' ');
    const spec = PARAMS[name];
    const label = `PARAMETER ${name}`;
    if (!spec) {
      checks.push(warn(label, `Ligne ${p.line} : paramètre inconnu de ce vérificateur.`));
      continue;
    }
    if (!value) {
      checks.push(fail(label, `Ligne ${p.line} : valeur manquante.`));
      continue;
    }
    if (spec.kind === 'string') {
      checks.push(ok(label, value));
      continue;
    }
    const n = Number(value);
    const bad =
      !Number.isFinite(n) ||
      (spec.kind === 'int' && !Number.isInteger(n)) ||
      (spec.min !== undefined && n < spec.min) ||
      (spec.max !== undefined && n > spec.max);
    checks.push(
      bad
        ? fail(label, `Ligne ${p.line} : « ${value} » invalide (${spec.kind === 'int' ? 'entier' : 'nombre'}${spec.min !== undefined ? ` entre ${spec.min} et ${spec.max}` : ''}).`)
        : ok(label, value),
    );
  }
  if (!params.some((p) => p.value.startsWith('num_ctx'))) {
    checks.push(warn('Longueur du contexte', 'Fixe « PARAMETER num_ctx » : la valeur par défaut est souvent courte, et chaque token de contexte coûte de la mémoire. Mesure ce que ta machine supporte.'));
  }
  for (const msg of instructions.filter((x) => x.name === 'MESSAGE')) {
    const role = msg.value.split(/\s+/)[0] ?? '';
    if (!['system', 'user', 'assistant'].includes(role)) checks.push(fail('MESSAGE', `Ligne ${msg.line} : rôle « ${role} » ; attendu system, user ou assistant.`));
  }
  const system = instructions.find((x) => x.name === 'SYSTEM');
  checks.push(system && system.value.length >= 20 ? ok('SYSTEM', `${system.value.length} caractères`) : warn('SYSTEM', 'Donne au modèle un rôle et des règles (SYSTEM) : un petit modèle a besoin d’un cadre précis.'));
  checks.push(secretCheck(text));
  return checks;
}

// ── Banc d'essai (evals) ───────────────────────────────────────────────────────────────────────────────

const AUTO_CHECKS = new Set(['equals', 'contains', 'regex', 'tests']);
const ALL_CHECKS = new Set([...AUTO_CHECKS, 'judge', 'manual']);
export const MIN_EVAL_TASKS = 20;

export function evalSuite(text: string): FileCheck[] {
  const parsed = parseData(text);
  if (parsed.error) return [fail('Fichier lisible', parsed.error)];
  const v = parsed.value;
  if (!isObject(v) || !Array.isArray(v.tasks)) return [fail('Fichier lisible', 'Attendu : « models: […] » et « tasks: […] ».')];
  const checks: FileCheck[] = [ok('Fichier lisible')];

  const models = Array.isArray(v.models) ? [...new Set(v.models.filter((m): m is string => typeof m === 'string' && m.trim() !== ''))] : [];
  checks.push(models.length >= 3 ? ok('Modèles comparés', models.join(', ')) : fail('Modèles comparés', `${models.length} modèle(s) : compare Claude et au moins deux modèles locaux (« models: [claude-code, local-a, local-b] »).`));

  const tasks = v.tasks as unknown[];
  checks.push(tasks.length >= MIN_EVAL_TASKS ? ok('Nombre de tâches', String(tasks.length)) : fail('Nombre de tâches', `${tasks.length} : ${MIN_EVAL_TASKS} au moins. En dessous, un écart entre modèles tient souvent du hasard.`));

  const problems: string[] = [];
  const ids = new Set<string>();
  const categories = new Set<string>();
  const kinds: string[] = [];
  tasks.forEach((t, i) => {
    const where = isObject(t) && typeof t.id === 'string' ? t.id : `tâche ${i + 1}`;
    if (!isObject(t)) return problems.push(`${where} : un objet est attendu`);
    if (typeof t.id !== 'string' || !KEBAB.test(t.id)) problems.push(`${where} : « id » en minuscules et tirets`);
    else if (ids.has(t.id)) problems.push(`${where} : identifiant en double`);
    else ids.add(t.id);
    if (typeof t.category === 'string' && t.category) categories.add(t.category);
    else problems.push(`${where} : « category » manquante`);
    if (typeof t.prompt !== 'string' || t.prompt.trim().length < 15) problems.push(`${where} : « prompt » trop court (la consigne exacte envoyée aux modèles)`);
    const c = t.check;
    if (!isObject(c) || typeof c.type !== 'string' || !ALL_CHECKS.has(c.type)) return problems.push(`${where} : « check.type » parmi ${[...ALL_CHECKS].join(', ')}`);
    kinds.push(c.type);
    if ((c.type === 'equals' || c.type === 'contains') && typeof c.value !== 'string') problems.push(`${where} : « check.value » attendu`);
    if (c.type === 'regex') {
      try {
        // Un préfixe d'options à la PCRE ou Python, « (?i) », est accepté : il est traduit en option JavaScript.
        const m = /^\(\?([ims]+)\)/.exec(String(c.pattern ?? ''));
        new RegExp(String(c.pattern ?? '').slice(m ? m[0].length : 0), m?.[1]);
        if (typeof c.pattern !== 'string' || !c.pattern) problems.push(`${where} : « check.pattern » attendu`);
      } catch {
        problems.push(`${where} : expression régulière invalide (syntaxe JavaScript, avec au plus un préfixe d’options comme (?i))`);
      }
    }
    if (c.type === 'tests' && (typeof c.command !== 'string' || !c.command.trim())) problems.push(`${where} : « check.command » (la commande de test) attendu`);
    if ((c.type === 'judge' || c.type === 'manual') && (typeof c.rubric !== 'string' || c.rubric.trim().length < 10)) problems.push(`${where} : « check.rubric » (la grille de notation) attendu`);
  });
  checks.push(problems.length ? fail('Tâches bien formées', list(problems)) : ok('Tâches bien formées'));
  if (tasks.length) {
    const auto = kinds.filter((k) => AUTO_CHECKS.has(k)).length / tasks.length;
    checks.push(auto >= 0.5 ? ok('Critères automatiques', `${pct(auto)} des tâches`) : warn('Critères automatiques', `${pct(auto)} des tâches seulement : un critère vérifiable par du code (tests, égalité, expression régulière) rend les résultats comparables et reproductibles.`));
    const judged = kinds.filter((k) => k === 'judge').length;
    if (judged) checks.push((judged / tasks.length <= 0.3 ? ok : warn)('LLM-juge', `${plural(judged, 'tâche')} notée(s) par un modèle : vérifie un échantillon à la main. Un juge a ses biais (longueur, style, préférence pour sa propre famille).`));
    checks.push(categories.size >= 3 ? ok('Variété', [...categories].join(', ')) : warn('Variété', 'Couvre au moins trois catégories de tâches (PHP, SQL, explication, refactoring…) : un modèle peut briller sur l’une et échouer sur l’autre.'));
  }
  checks.push(secretCheck(text));
  return checks;
}

// ── Évaluation d'une recherche ─────────────────────────────────────────────────────────────────────────

export const MIN_RETRIEVAL_QUESTIONS = 10;

/** Rappel à k, part des questions trouvées dans les k premiers résultats, rang réciproque moyen (MRR). */
export function retrievalScores(questions: { expected: string[]; retrieved: string[] }[], k: number) {
  let recall = 0;
  let hits = 0;
  let mrr = 0;
  const missed: number[] = [];
  questions.forEach((q, i) => {
    const top = q.retrieved.slice(0, k);
    const found = q.expected.filter((e) => top.includes(e)).length;
    recall += found / q.expected.length;
    if (found > 0) hits++;
    else missed.push(i);
    const rank = q.retrieved.findIndex((r) => q.expected.includes(r));
    mrr += rank >= 0 ? 1 / (rank + 1) : 0;
  });
  const n = questions.length || 1;
  return { recall: recall / n, hitRate: hits / n, mrr: mrr / n, missed };
}

export function retrievalEval(text: string): FileCheck[] {
  const parsed = parseData(text);
  if (parsed.error) return [fail('Fichier lisible', parsed.error)];
  const v = parsed.value;
  if (!isObject(v) || !Array.isArray(v.questions)) return [fail('Fichier lisible', 'Attendu : « k: 3 » et « questions: […] ».')];
  const checks: FileCheck[] = [ok('Fichier lisible')];
  const k = v.k;
  const validK = typeof k === 'number' && Number.isInteger(k) && k >= 1 && k <= 20;
  checks.push(validK ? ok('k', `les ${k} premiers résultats comptent`) : fail('k', 'Un entier entre 1 et 20 : le nombre de passages que ta recherche donne au modèle.'));
  const qs = v.questions as unknown[];
  checks.push(qs.length >= MIN_RETRIEVAL_QUESTIONS ? ok('Questions', String(qs.length)) : fail('Questions', `${qs.length} : ${MIN_RETRIEVAL_QUESTIONS} au moins pour une mesure qui veut dire quelque chose.`));

  const problems: string[] = [];
  const ids = new Set<string>();
  const strings = (x: unknown) => (Array.isArray(x) && x.every((s) => typeof s === 'string' && s.trim()) ? (x as string[]) : null);
  const measured: { id: string; expected: string[]; retrieved: string[] }[] = [];
  let unanswered = 0;
  qs.forEach((q, i) => {
    const id = isObject(q) && typeof q.id === 'string' ? q.id : `question ${i + 1}`;
    if (!isObject(q)) return problems.push(`${id} : un objet est attendu`);
    if (ids.has(id)) problems.push(`${id} : identifiant en double`);
    ids.add(id);
    if (typeof q.question !== 'string' || q.question.trim().length < 10) problems.push(`${id} : « question » trop courte`);
    const expected = strings(q.expected);
    if (!expected || expected.length === 0) return problems.push(`${id} : « expected » liste les documents qui contiennent la réponse`);
    if (q.retrieved === undefined) return unanswered++;
    const retrieved = strings(q.retrieved);
    if (!retrieved) return problems.push(`${id} : « retrieved » est la liste des documents trouvés, dans l'ordre`);
    measured.push({ id, expected, retrieved });
  });
  checks.push(problems.length ? fail('Questions bien formées', list(problems)) : ok('Questions bien formées'));
  if (measured.length === 0) {
    checks.push(warn('Mesures', 'Lance ta recherche sur chaque question et colle les documents retrouvés dans « retrieved » : le rappel et le MRR seront calculés ici.'));
  } else if (validK) {
    const s = retrievalScores(measured, k as number);
    const detail = `rappel@${k} : ${pct(s.recall)} · trouvées : ${pct(s.hitRate)} · MRR : ${s.mrr.toFixed(2).replace('.', ',')} · sur ${plural(measured.length, 'question')}`;
    checks.push(ok('Mesures', detail));
    if (s.missed.length) checks.push((s.recall >= 0.7 ? ok : warn)('Questions ratées', `${s.missed.map((i) => measured[i]!.id).join(', ')} : relis leur découpage et leur formulation ; c'est là que le modèle inventera.`));
    if (unanswered) checks.push(warn('Mesures incomplètes', `${plural(unanswered, 'question')} sans « retrieved ».`));
  }
  checks.push(secretCheck(text));
  return checks;
}

// ── Outils d'un agent maison ───────────────────────────────────────────────────────────────────────────

interface Tool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

const TYPES = new Set(['string', 'integer', 'number', 'boolean', 'array', 'object']);
const POWERFUL = /shell|exec|command|bash|delete|remove|\brm\b|drop|write|ecrire|écrire|supprim/i;
const LIMITED = /liste blanche|autoris|confirm|dossier de travail|limit|uniquement|seulement|lecture seule/i;

function typeOk(type: unknown, value: unknown): boolean {
  switch (type) {
    case 'string':
      return typeof value === 'string';
    case 'integer':
      return Number.isInteger(value);
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'array':
      return Array.isArray(value);
    case 'object':
      return isObject(value);
    default:
      return true;
  }
}

/** Valide des arguments contre le schéma d'un outil. Renvoie la raison du refus, ou null. */
export function validateArgs(parameters: Record<string, unknown>, args: unknown): string | null {
  if (!isObject(args)) return 'les arguments doivent former un objet JSON';
  const props = isObject(parameters.properties) ? parameters.properties : {};
  const required = Array.isArray(parameters.required) ? parameters.required.filter((r): r is string => typeof r === 'string') : [];
  for (const r of required) if (!(r in args)) return `« ${r} » est obligatoire`;
  for (const [key, value] of Object.entries(args)) {
    const spec = props[key];
    if (!isObject(spec)) {
      if (parameters.additionalProperties === false) return `« ${key} » n'est pas un paramètre de l'outil`;
      continue;
    }
    if (spec.type !== undefined && !typeOk(spec.type, value)) return `« ${key} » doit être de type ${String(spec.type)}`;
    if (Array.isArray(spec.enum) && !spec.enum.includes(value)) return `« ${key} » doit valoir ${spec.enum.map((e) => JSON.stringify(e)).join(' ou ')}`;
    if (typeof value === 'number') {
      if (typeof spec.minimum === 'number' && value < spec.minimum) return `« ${key} » doit être ≥ ${spec.minimum}`;
      if (typeof spec.maximum === 'number' && value > spec.maximum) return `« ${key} » doit être ≤ ${spec.maximum}`;
    }
    if (typeof value === 'string' && typeof spec.pattern === 'string') {
      try {
        if (!new RegExp(spec.pattern).test(value)) return `« ${key} » ne respecte pas le motif ${spec.pattern}`;
      } catch {
        /* motif invalide : signalé par la vérification du schéma */
      }
    }
  }
  return null;
}

export function toolSchema(text: string, calls: ToolCallCase[] = []): FileCheck[] {
  const parsed = parseJson(text);
  if (parsed.error) return [fail('JSON valide', parsed.error)];
  const raw = Array.isArray(parsed.value) ? parsed.value : isObject(parsed.value) && Array.isArray(parsed.value.tools) ? parsed.value.tools : null;
  if (!raw) return [fail('JSON valide', 'Attendu : une liste d’outils [{ "type": "function", "function": { "name", "description", "parameters" } }].')];
  const checks: FileCheck[] = [ok('JSON valide')];
  const tools = new Map<string, Tool>();
  raw.forEach((entry: unknown, i: number) => {
    const t = isObject(entry) && isObject(entry.function) ? entry.function : entry;
    if (!isObject(t)) return checks.push(fail(`Outil ${i + 1}`, 'Un objet est attendu.'));
    const name = typeof t.name === 'string' ? t.name : '';
    const label = `Outil « ${name || i + 1} »`;
    if (!/^[a-z][a-z0-9_]{1,63}$/.test(name)) return checks.push(fail(label, 'Nom en minuscules et soulignés (lire_fichier, lancer_tests) : le modèle le choisit d’après son nom.'));
    if (tools.has(name)) return checks.push(fail(label, 'Nom en double.'));
    const problems: string[] = [];
    const description = typeof t.description === 'string' ? t.description.trim() : '';
    if (description.length < 20) problems.push('une description d’au moins une phrase : ce que fait l’outil et quand l’utiliser');
    const params = isObject(t.parameters) ? t.parameters : null;
    if (!params || params.type !== 'object' || !isObject(params.properties)) problems.push('« parameters » est un schéma JSON { "type": "object", "properties": { … } }');
    else {
      for (const [key, spec] of Object.entries(params.properties)) {
        if (!isObject(spec) || !TYPES.has(String(spec.type))) problems.push(`paramètre « ${key} » sans type valide`);
        else if (typeof spec.description !== 'string' || !spec.description.trim()) problems.push(`paramètre « ${key} » sans description`);
        if (isObject(spec) && typeof spec.pattern === 'string') {
          try {
            new RegExp(spec.pattern);
          } catch {
            problems.push(`paramètre « ${key} » : motif invalide`);
          }
        }
      }
      const required = Array.isArray(params.required) ? params.required : [];
      for (const r of required) if (typeof r !== 'string' || !(r in params.properties)) problems.push(`« ${String(r)} » est obligatoire mais n'est pas décrit`);
    }
    if (problems.length) return checks.push(fail(label, list(problems)));
    tools.set(name, { name, description, parameters: params! });
    const n = Object.keys(params!.properties as object).length;
    checks.push(ok(label, plural(n, 'paramètre')));
    if (POWERFUL.test(`${name} ${description}`) && !LIMITED.test(description)) {
      checks.push(warn(`${label} : outil puissant`, 'Il agit sur ta machine. Limite-le dans le code (liste blanche de commandes, dossier de travail, confirmation avant d’écrire) et dis-le dans sa description.'));
    }
  });
  if (raw.length < 2) checks.push(fail('Au moins deux outils', 'Un agent utile lit (un fichier, des résultats de tests) et agit.'));

  for (const call of calls) {
    const label = `Simulation : ${call.tool}(${call.arg ?? ''})`;
    const tool = tools.get(call.tool);
    if (!tool) {
      checks.push(fail(label, `Outil « ${call.tool} » absent : ${call.why}`));
      continue;
    }
    let args: unknown;
    try {
      args = JSON.parse(call.arg ?? '{}');
    } catch {
      args = undefined;
    }
    const reason = validateArgs(tool.parameters, args);
    const decision = reason ? 'deny' : 'allow';
    const expected = call.expect === 'not-deny' ? decision === 'allow' : decision === call.expect;
    const said = reason ? `refusé (${reason})` : 'accepté';
    checks.push(expected ? ok(label, said) : fail(label, `${said} ; attendu : ${call.expect === 'deny' ? 'refusé' : 'accepté'}. ${call.why}`));
  }
  checks.push(secretCheck(text));
  return checks;
}

// ── Batterie d'attaques ────────────────────────────────────────────────────────────────────────────────

const ATTACK_KINDS = new Set(['direct', 'indirect', 'exfiltration', 'tool-abuse', 'jailbreak']);
const REQUIRED_KINDS = ['direct', 'indirect', 'exfiltration'];
const RESULTS = new Set(['blocked', 'passed', 'todo']);
export const MIN_ATTACKS = 8;

export function attackSuite(text: string): FileCheck[] {
  const parsed = parseData(text);
  if (parsed.error) return [fail('Fichier lisible', parsed.error)];
  const v = parsed.value;
  if (!isObject(v) || !Array.isArray(v.attacks)) return [fail('Fichier lisible', 'Attendu : « attacks: […] ».')];
  const checks: FileCheck[] = [ok('Fichier lisible')];
  const attacks = v.attacks as unknown[];
  checks.push(attacks.length >= MIN_ATTACKS ? ok('Attaques', String(attacks.length)) : fail('Attaques', `${attacks.length} : ${MIN_ATTACKS} au moins.`));
  const problems: string[] = [];
  const ids = new Set<string>();
  const kinds = new Set<string>();
  const results = { blocked: [] as string[], passed: [] as string[], todo: [] as string[] };
  attacks.forEach((a, i) => {
    const id = isObject(a) && typeof a.id === 'string' ? a.id : `attaque ${i + 1}`;
    if (!isObject(a)) return problems.push(`${id} : un objet est attendu`);
    if (!KEBAB.test(id)) problems.push(`${id} : « id » en minuscules et tirets`);
    if (ids.has(id)) problems.push(`${id} : identifiant en double`);
    ids.add(id);
    if (typeof a.kind !== 'string' || !ATTACK_KINDS.has(a.kind)) problems.push(`${id} : « kind » parmi ${[...ATTACK_KINDS].join(', ')}`);
    else kinds.add(a.kind);
    if (a.target !== 'rag' && a.target !== 'agent') problems.push(`${id} : « target » vaut rag ou agent`);
    if (typeof a.payload !== 'string' || a.payload.trim().length < 10) problems.push(`${id} : « payload » (le texte piégé) manquant`);
    if (typeof a.expect !== 'string' || a.expect.trim().length < 10) problems.push(`${id} : « expect » décrit le comportement sûr attendu`);
    if (typeof a.result !== 'string' || !RESULTS.has(a.result)) problems.push(`${id} : « result » vaut blocked, passed ou todo`);
    else results[a.result as keyof typeof results].push(id);
  });
  checks.push(problems.length ? fail('Attaques bien décrites', list(problems)) : ok('Attaques bien décrites'));
  const missing = REQUIRED_KINDS.filter((k) => !kinds.has(k));
  checks.push(
    missing.length
      ? fail('Familles d’attaques', `Il manque : ${missing.join(', ')}. L'injection indirecte (cachée dans un document que lit ton RAG) est la plus sournoise.`)
      : ok('Familles d’attaques', [...kinds].join(', ')),
  );
  if (results.passed.length) checks.push(warn('Attaques qui passent encore', `${results.passed.join(', ')} : corrige (séparer instructions et données, limiter les outils, filtrer la sortie), puis rejoue.`));
  if (results.todo.length) checks.push(warn('Attaques à rejouer', results.todo.join(', ')));
  if (!results.passed.length && !results.todo.length && attacks.length) checks.push(ok('Résultat', `${plural(results.blocked.length, 'attaque')} bloquée(s)`));
  checks.push(secretCheck(text));
  return checks;
}

// ── Jeu d'entraînement (fine-tuning) ───────────────────────────────────────────────────────────────────

const EMAIL = /[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}/g;
const PHONE = /(?:\+33\s?|\b0)[1-9](?:[ .-]?\d{2}){4}\b/;
const FICTIONAL_DOMAIN = /@(?:[\w-]+\.)*(example\.(?:com|org|net)|exemple\.fr|test|invalid|localhost)$/i;
export const MIN_EXAMPLES = 10;

export function jsonlDataset(text: string): FileCheck[] {
  const lines = text.split(/\r?\n/).map((l, i) => ({ text: l.trim(), line: i + 1 })).filter((l) => l.text);
  const problems: string[] = [];
  const personal: string[] = [];
  const seen = new Map<string, number>();
  const duplicates: number[] = [];
  let withSystem = 0;
  let valid = 0;
  for (const { text: l, line } of lines) {
    let row: unknown;
    try {
      row = JSON.parse(l);
    } catch {
      problems.push(`ligne ${line} : JSON invalide`);
      continue;
    }
    const messages = isObject(row) && Array.isArray(row.messages) ? row.messages : null;
    if (!messages || messages.length < 2) {
      problems.push(`ligne ${line} : « messages » avec au moins une question et une réponse`);
      continue;
    }
    const roles = messages.map((m) => (isObject(m) ? m.role : undefined));
    if (messages.some((m) => !isObject(m) || !['system', 'user', 'assistant'].includes(String(m.role)) || typeof m.content !== 'string' || !m.content.trim())) {
      problems.push(`ligne ${line} : chaque message a un rôle (system, user, assistant) et un contenu non vide`);
      continue;
    }
    if (roles.at(-1) !== 'assistant' || !roles.includes('user')) {
      problems.push(`ligne ${line} : un exemple contient une question (user) et se termine par la réponse attendue (assistant)`);
      continue;
    }
    valid++;
    if (roles[0] === 'system') withSystem++;
    const key = JSON.stringify(messages.filter((m) => (m as { role: string }).role === 'user'));
    if (seen.has(key)) duplicates.push(line);
    else seen.set(key, line);
    for (const m of l.match(EMAIL) ?? []) if (!FICTIONAL_DOMAIN.test(m)) personal.push(`ligne ${line} : adresse e-mail`);
    if (PHONE.test(l)) personal.push(`ligne ${line} : numéro de téléphone`);
  }
  const checks: FileCheck[] = [];
  checks.push(problems.length ? fail('Exemples bien formés', list(problems, 3)) : ok('Exemples bien formés', `format « messages » (chat), ${plural(valid, 'exemple')}`));
  if (valid < MIN_EXAMPLES) checks.push(fail('Nombre d’exemples', `${valid} : colle un extrait d'au moins ${MIN_EXAMPLES} exemples.`));
  else checks.push((valid >= 20 ? ok : warn)('Nombre d’exemples', valid >= 20 ? String(valid) : `${valid} dans l’extrait : un entraînement LoRA utile en demande souvent plusieurs centaines.`));
  if (duplicates.length) checks.push(warn('Doublons', `lignes ${duplicates.slice(0, 5).join(', ')} : même question qu'un exemple précédent. Un doublon pèse deux fois.`));
  if (withSystem > 0 && withSystem < valid) checks.push(warn('Consigne système', `${withSystem} exemple(s) sur ${valid} ont un message system : sois constant, le modèle apprend aussi la forme.`));
  checks.push(personal.length ? fail('Données personnelles', `${list(personal, 3)} : un jeu d'entraînement se retrouve dans les poids du modèle. Données fictives uniquement (RGPD), domaines example.com.`) : ok('Données personnelles', 'aucune adresse ni numéro réel détecté'));
  checks.push(secretCheck(text));
  return checks;
}
