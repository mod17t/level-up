// Vérificateurs de l'Atelier IA : ils relisent les fichiers d'un projet Claude Code (CLAUDE.md, settings.json,
// SKILL.md, hooks, .mcp.json…) sans appeler aucune IA ni exécuter le code de l'apprenant.
//
// Ce qui est vérifié : la structure (JSON valide, champs obligatoires, formats), des règles de bon sens (pas de
// secret en clair, taille raisonnable) et des simulations déterministes : quelles règles de permission
// s'appliquent à un appel d'outil donné, quels hooks se déclenchent pour un événement donné.
//
// Les fonctionnalités de Claude Code évoluent vite : un champ inconnu donne un avertissement, jamais un échec.
import { parse as parseYaml } from 'yaml';
import { fail, isObject, lineCount, MAX_FILE, ok, parseJson, plural, secretCheck, warn, type FileCheck } from './atelier-common.ts';
export { MAX_FILE, type FileCheck };
import { attackSuite, evalSuite, jsonlDataset, modelfile, retrievalEval, toolSchema } from './atelier-check-b.ts';

export type CheckerKind =
  | 'claude-md'
  | 'settings-json'
  | 'skill-md'
  | 'command-md'
  | 'agent-md'
  | 'hook-script'
  | 'headless-script'
  | 'mcp-json'
  | 'plugin-json'
  // Partie B
  | 'modelfile'
  | 'eval-suite'
  | 'retrieval-eval'
  | 'tool-schema'
  | 'attack-suite'
  | 'jsonl-dataset';

export const CHECKER_KINDS: readonly CheckerKind[] = [
  'claude-md',
  'settings-json',
  'skill-md',
  'command-md',
  'agent-md',
  'hook-script',
  'headless-script',
  'mcp-json',
  'plugin-json',
  'modelfile',
  'eval-suite',
  'retrieval-eval',
  'tool-schema',
  'attack-suite',
  'jsonl-dataset',
];

/** Un appel d'outil simulé, confronté aux règles de permission (`permissions.allow/ask/deny`). */
export interface SimulatedCall {
  tool: string;
  /** Chemin (Read, Edit, Write), commande (Bash), ou arguments JSON d'un outil d'agent maison (tool-schema). */
  arg?: string;
  expect: 'allow' | 'deny' | 'not-deny';
  /** Pourquoi on attend ce résultat (affiché en cas d'écart). */
  why: string;
}

/** Un événement simulé, confronté à la configuration des hooks. */
export interface SimulatedEvent {
  event: string;
  tool?: string;
  expect: 'fires' | 'silent';
  why: string;
}

export interface CheckOptions {
  /** Chemin du fichier dans le projet (pour vérifier le nom d'un skill d'après son dossier, par exemple). */
  path?: string;
  calls?: SimulatedCall[];
  events?: SimulatedEvent[];
}

// ── Front matter ───────────────────────────────────────────────────────────────────────────────────────

function frontMatter(text: string): { header: Record<string, unknown> | null; body: string; error?: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { header: null, body: text };
  try {
    const header = parseYaml(m[1]!) as unknown;
    if (header === null || typeof header !== 'object' || Array.isArray(header)) return { header: null, body: m[2]!, error: 'l’en-tête doit être une liste de clés « nom: valeur »' };
    return { header: header as Record<string, unknown>, body: m[2]! };
  } catch (e) {
    return { header: null, body: m[2]!, error: `YAML invalide : ${(e as Error).message.split('\n')[0]}` };
  }
}

// ── CLAUDE.md ──────────────────────────────────────────────────────────────────────────────────────────

function claudeMd(text: string): FileCheck[] {
  const checks: FileCheck[] = [];
  const lines = lineCount(text);
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words < 30) checks.push(fail('Assez de contenu', `${plural(words, 'mot')} : décris au moins le projet, comment le lancer et le tester, et tes conventions.`));
  else checks.push(ok('Assez de contenu', plural(words, 'mot')));
  if (lines > 300) checks.push(fail('Taille raisonnable', `${lines} lignes : ce fichier est chargé à chaque session. Au-delà de 200 lignes, il coûte du contexte à chaque message et ses consignes se diluent.`));
  else if (lines > 200) checks.push(warn('Taille raisonnable', `${lines} lignes : vise moins de 200. Déplace les détails dans des fichiers importés (@chemin) ou dans des skills.`));
  else checks.push(ok('Taille raisonnable', `${lines} lignes`));
  if (/^#{1,3} \S/m.test(text)) checks.push(ok('Organisé en sections'));
  else checks.push(warn('Organisé en sections', 'Des titres (## Commandes, ## Conventions…) aident le modèle comme toi à retrouver une consigne.'));
  if (/`[^`\n]+`|```/.test(text)) checks.push(ok('Commandes exactes'));
  else checks.push(warn('Commandes exactes', 'Donne les commandes exactes entre accents graves (`composer test`, `php bin/jeu.php`) : le modèle les recopie au lieu de les deviner.'));
  checks.push(secretCheck(text));
  return checks;
}

// ── settings.json ──────────────────────────────────────────────────────────────────────────────────────

/** Clés de premier niveau connues (vérifié le 2026-12-03) ; une clé inconnue n'est qu'un avertissement. */
const SETTINGS_KEYS = new Set([
  '$schema', 'permissions', 'hooks', 'env', 'model', 'outputStyle', 'statusLine', 'includeCoAuthoredBy', 'cleanupPeriodDays',
  'enabledPlugins', 'extraKnownMarketplaces', 'enableAllProjectMcpServers', 'enabledMcpjsonServers', 'disabledMcpjsonServers',
  'apiKeyHelper', 'forceLoginMethod', 'sandbox', 'spinnerTipsEnabled', 'alwaysThinkingEnabled', 'attribution', 'language',
  'disableAllHooks', 'companyAnnouncements', 'awsAuthRefresh', 'awsCredentialExport', 'otelHeadersHelper', 'autoUpdatesChannel',
]);
const PERMISSION_MODES = new Set(['default', 'acceptEdits', 'plan', 'bypassPermissions', 'dontAsk', 'auto']);
/** Événements de hooks connus (vérifié le 2026-12-03). */
export const HOOK_EVENTS = new Set([
  'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'PermissionRequest', 'UserPromptSubmit', 'Notification', 'Stop',
  'SubagentStart', 'SubagentStop', 'PreCompact', 'SessionStart', 'SessionEnd',
]);
/** Événements où le filtre `matcher` porte sur le nom de l'outil. */
const TOOL_EVENTS = new Set(['PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'PermissionRequest']);
const RULE = /^(mcp__[\w-]+(__[\w-]+)?|[A-Z][A-Za-z]*)(\((.+)\))?$/;

interface Rule {
  tool: string;
  spec?: string;
}

function parseRule(rule: string): Rule | null {
  const m = RULE.exec(rule.trim());
  if (!m) return null;
  return { tool: m[1]!, ...(m[4] !== undefined ? { spec: m[4] } : {}) };
}

/** Motif de type glob : `**` traverse les dossiers, `*` non. */
function globToRegExp(glob: string): RegExp {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]!;
    if (c === '*' && glob[i + 1] === '*') {
      re += '.*';
      i++;
      if (glob[i + 1] === '/') i++;
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`);
}

const stripDot = (p: string) => p.replace(/^\.\//, '').replace(/^\/(?!\/)/, '');

/** Un chemin correspond-il au motif d'une règle Read/Edit ? (sémantique simplifiée de .gitignore) */
function pathMatches(spec: string, path: string): boolean {
  const target = stripDot(path);
  const pattern = stripDot(spec.replace(/^\/\//, '/'));
  // Sans « / », le motif vaut à n'importe quelle profondeur, comme dans un .gitignore.
  if (!pattern.includes('/')) return globToRegExp(pattern).test(target.split('/').pop() ?? target);
  if (globToRegExp(pattern).test(target)) return true;
  // « dossier/** » couvre aussi le dossier lui-même ; « dossier » couvre son contenu.
  return target.startsWith(`${pattern.replace(/\/\*\*$/, '')}/`);
}

/** Une commande correspond-elle au motif d'une règle Bash ? `cmd:*` est un préfixe ; `*` remplace n'importe quoi. */
function commandMatches(spec: string, command: string): boolean {
  const cmd = command.trim();
  if (spec.endsWith(':*')) {
    const prefix = spec.slice(0, -2);
    return cmd === prefix || cmd.startsWith(`${prefix} `);
  }
  if (spec.includes('*')) return new RegExp(`^${spec.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`).test(cmd);
  return cmd === spec;
}

/** Les outils d'édition partagent les règles Edit ; Grep et Glob suivent les règles Read. */
const RULE_FAMILY: Record<string, string> = { Write: 'Edit', MultiEdit: 'Edit', NotebookEdit: 'Edit', Grep: 'Read', Glob: 'Read' };

function ruleApplies(rule: Rule, tool: string, arg: string | undefined): boolean {
  const family = RULE_FAMILY[tool] ?? tool;
  if (rule.tool !== tool && rule.tool !== family) return false;
  if (rule.spec === undefined || rule.spec === '*') return true;
  if (arg === undefined) return false;
  if (family === 'Bash') {
    // Une commande composée est jugée morceau par morceau : une règle « deny » sur l'un des morceaux suffit.
    return arg.split(/&&|\|\||;|\|/).some((part) => commandMatches(rule.spec!, part));
  }
  if (family === 'Read' || family === 'Edit') return pathMatches(rule.spec, arg);
  return rule.spec === arg;
}

/** Décision pour un appel : « deny » l'emporte sur « ask », qui l'emporte sur « allow » ; sinon on demande. */
export function decide(permissions: { allow?: string[]; ask?: string[]; deny?: string[] }, tool: string, arg?: string): { decision: 'allow' | 'ask' | 'deny'; rule?: string } {
  for (const kind of ['deny', 'ask', 'allow'] as const) {
    for (const raw of permissions[kind] ?? []) {
      const rule = parseRule(raw);
      if (rule && ruleApplies(rule, tool, arg)) return { decision: kind, rule: raw };
    }
  }
  return { decision: 'ask' };
}

function hookFires(hooks: Record<string, unknown>, event: string, tool?: string): string | null {
  const groups = hooks[event];
  if (!Array.isArray(groups)) return null;
  for (const g of groups) {
    if (!isObject(g) || !Array.isArray(g.hooks) || g.hooks.length === 0) continue;
    const matcher = typeof g.matcher === 'string' ? g.matcher : '';
    if (!TOOL_EVENTS.has(event) || matcher === '' || matcher === '*') return matcher || '(tous)';
    try {
      if (tool !== undefined && new RegExp(`^(?:${matcher})$`).test(tool)) return matcher;
    } catch {
      /* matcher invalide : signalé ailleurs */
    }
  }
  return null;
}

const callLabel = (c: { tool: string; arg?: string }) => (c.arg !== undefined ? `${c.tool}(${c.arg})` : c.tool);
const DECISION_FR = { allow: 'autorisé', ask: 'demande ta confirmation', deny: 'refusé' } as const;

function settingsJson(text: string, opts: CheckOptions): FileCheck[] {
  const parsed = parseJson(text);
  if (parsed.error) return [fail('JSON valide', parsed.error)];
  if (!isObject(parsed.value)) return [fail('JSON valide', 'Le fichier doit contenir un objet { … }.')];
  const s = parsed.value;
  const checks: FileCheck[] = [ok('JSON valide')];
  const unknown = Object.keys(s).filter((k) => !SETTINGS_KEYS.has(k));
  if (unknown.length) checks.push(warn('Clés connues', `Inconnues de ce vérificateur : ${unknown.join(', ')}. Vérifie l’orthographe dans la documentation (une clé mal écrite est ignorée sans erreur).`));

  // Permissions.
  const permissions: { allow?: string[]; ask?: string[]; deny?: string[] } = {};
  if (s.permissions !== undefined) {
    if (!isObject(s.permissions)) checks.push(fail('Permissions', '« permissions » doit être un objet.'));
    else {
      const bad: string[] = [];
      for (const kind of ['allow', 'ask', 'deny'] as const) {
        const list = s.permissions[kind];
        if (list === undefined) continue;
        if (!Array.isArray(list) || list.some((r) => typeof r !== 'string')) {
          bad.push(`« ${kind} » doit être une liste de chaînes`);
          continue;
        }
        permissions[kind] = list as string[];
        for (const r of list as string[]) if (!parseRule(r)) bad.push(`règle « ${r} » mal formée (attendu : Outil ou Outil(motif))`);
      }
      const mode = s.permissions.defaultMode;
      if (mode !== undefined && (typeof mode !== 'string' || !PERMISSION_MODES.has(mode))) bad.push(`defaultMode « ${String(mode)} » inconnu`);
      if (bad.length) checks.push(fail('Règles de permission bien formées', bad.join(' ; ')));
      else checks.push(ok('Règles de permission bien formées', `${(permissions.allow ?? []).length} allow, ${(permissions.ask ?? []).length} ask, ${(permissions.deny ?? []).length} deny`));
      if (mode === 'bypassPermissions') checks.push(warn('Mode par défaut prudent', 'bypassPermissions désactive toutes les confirmations : à réserver à un conteneur jetable.'));
    }
  }

  // Hooks.
  const hooks = isObject(s.hooks) ? s.hooks : {};
  if (s.hooks !== undefined) {
    if (!isObject(s.hooks)) checks.push(fail('Hooks bien formés', '« hooks » doit être un objet { "PreToolUse": [ … ] }.'));
    else {
      const bad: string[] = [];
      const unknownEvents: string[] = [];
      let count = 0;
      for (const [event, groups] of Object.entries(s.hooks)) {
        if (!HOOK_EVENTS.has(event)) unknownEvents.push(event);
        if (!Array.isArray(groups)) {
          bad.push(`${event} : une liste de groupes est attendue`);
          continue;
        }
        for (const g of groups) {
          if (!isObject(g) || !Array.isArray(g.hooks)) {
            bad.push(`${event} : chaque groupe a la forme { "matcher": "…", "hooks": [ … ] }`);
            continue;
          }
          if (g.matcher !== undefined) {
            if (typeof g.matcher !== 'string') bad.push(`${event} : « matcher » est une chaîne`);
            else
              try {
                new RegExp(g.matcher);
              } catch {
                bad.push(`${event} : matcher « ${g.matcher} » n’est pas une expression régulière valide`);
              }
          }
          for (const h of g.hooks) {
            count++;
            if (!isObject(h) || typeof h.type !== 'string') bad.push(`${event} : chaque hook a un « type »`);
            else if (h.type === 'command' && (typeof h.command !== 'string' || !h.command.trim())) bad.push(`${event} : un hook « command » a une commande`);
            else if (h.timeout !== undefined && (typeof h.timeout !== 'number' || h.timeout <= 0)) bad.push(`${event} : « timeout » est un nombre de secondes`);
          }
        }
      }
      if (bad.length) checks.push(fail('Hooks bien formés', bad.join(' ; ')));
      else checks.push(ok('Hooks bien formés', plural(count, 'hook')));
      if (unknownEvents.length) checks.push(warn('Événements connus', `Inconnus de ce vérificateur : ${unknownEvents.join(', ')}. Un nom mal écrit ne se déclenche jamais.`));
    }
  }

  for (const c of opts.calls ?? []) {
    const { decision, rule } = decide(permissions, c.tool, c.arg);
    const good = c.expect === 'not-deny' ? decision !== 'deny' : decision === c.expect;
    const got = `${DECISION_FR[decision]}${rule ? ` (règle ${rule})` : ' (aucune règle : Claude demande)'}`;
    checks.push(good ? ok(`Simulation : ${callLabel(c)}`, got) : fail(`Simulation : ${callLabel(c)}`, `${got}. ${c.why}`));
  }
  for (const e of opts.events ?? []) {
    const matcher = hookFires(hooks, e.event, e.tool);
    const label = `Événement : ${e.event}${e.tool ? ` sur ${e.tool}` : ''}`;
    const fired = matcher !== null;
    const good = (e.expect === 'fires') === fired;
    const got = fired ? `un hook se déclenche (matcher ${matcher})` : 'aucun hook ne se déclenche';
    checks.push(good ? ok(label, got) : fail(label, `${got}. ${e.why}`));
  }
  checks.push(secretCheck(text));
  return checks;
}

// ── SKILL.md, commandes, sous-agents ───────────────────────────────────────────────────────────────────

const RESERVED = /anthropic|claude/;

function skillMd(text: string, opts: CheckOptions): FileCheck[] {
  const { header, body, error } = frontMatter(text);
  if (error) return [fail('En-tête YAML', error)];
  if (!header) return [fail('En-tête YAML', 'Un SKILL.md commence par un en-tête entre deux lignes « --- », avec au moins name et description.')];
  const checks: FileCheck[] = [ok('En-tête YAML')];
  const name = header.name;
  if (typeof name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) checks.push(fail('name', 'Obligatoire : minuscules, chiffres et tirets, 64 caractères au plus.'));
  else if (RESERVED.test(name)) checks.push(fail('name', '« claude » et « anthropic » sont réservés.'));
  else {
    const folder = opts.path?.split('/').slice(-2, -1)[0];
    if (folder && folder !== name) checks.push(warn('name', `« ${name} » diffère du dossier « ${folder} » : garde le même nom pour t’y retrouver.`));
    else checks.push(ok('name', name));
  }
  const description = header.description;
  if (typeof description !== 'string' || description.trim().length < 20) checks.push(fail('description', 'Obligatoire (au moins une phrase) : c’est sur elle seule que Claude décide de charger le skill.'));
  else if (description.length > 1024) checks.push(fail('description', `${description.length} caractères : 1024 au plus.`));
  else if (!/quand|lorsque|si |when|pour |use /i.test(description)) checks.push(warn('description', 'Dis aussi QUAND l’utiliser (« Utilise-le quand… ») : sans ça, Claude ne saura pas le déclencher au bon moment.'));
  else checks.push(ok('description', `${description.length} caractères`));
  const bodyLines = lineCount(body.trim());
  if (body.trim().split(/\s+/).length < 20) checks.push(fail('Instructions', 'Le corps du fichier contient les instructions suivies quand le skill est chargé : décris les étapes.'));
  else if (bodyLines > 500) checks.push(warn('Instructions', `${bodyLines} lignes : au-delà de 500, découpe en fichiers de référence chargés à la demande.`));
  else checks.push(ok('Instructions', `${bodyLines} lignes`));
  checks.push(secretCheck(text));
  return checks;
}

function commandMd(text: string): FileCheck[] {
  const { header, body, error } = frontMatter(text);
  if (error) return [fail('En-tête YAML', error)];
  const checks: FileCheck[] = [];
  if (header) {
    checks.push(ok('En-tête YAML'));
    if (header.description !== undefined && typeof header.description !== 'string') checks.push(fail('description', 'Une chaîne de caractères.'));
  }
  if (!header || typeof header.description !== 'string') checks.push(warn('description', 'Ajoute une description : elle s’affiche dans la liste des commandes.'));
  if (body.trim().split(/\s+/).length < 8) checks.push(fail('Consigne', 'Le corps est la consigne envoyée à Claude quand tu tapes la commande.'));
  else checks.push(ok('Consigne'));
  if (/\$ARGUMENTS|\$\d/.test(body)) checks.push(ok('Arguments', 'utilise $ARGUMENTS'));
  else checks.push(warn('Arguments', 'Sans $ARGUMENTS (ou $1, $2…), ce que tu tapes après la commande est ignoré.'));
  checks.push(secretCheck(text));
  return checks;
}

function agentMd(text: string, opts: CheckOptions): FileCheck[] {
  const { header, body, error } = frontMatter(text);
  if (error) return [fail('En-tête YAML', error)];
  if (!header) return [fail('En-tête YAML', 'Un sous-agent commence par un en-tête « --- » avec name et description.')];
  const checks: FileCheck[] = [ok('En-tête YAML')];
  if (typeof header.name !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(header.name)) checks.push(fail('name', 'Obligatoire : minuscules, chiffres et tirets.'));
  else {
    const file = opts.path?.split('/').pop()?.replace(/\.md$/, '');
    checks.push(file && file !== header.name ? warn('name', `« ${header.name} » diffère du fichier « ${file}.md ».`) : ok('name', header.name));
  }
  if (typeof header.description !== 'string' || header.description.trim().length < 20) checks.push(fail('description', 'Obligatoire : Claude s’en sert pour décider quand déléguer à cet agent.'));
  else checks.push(ok('description'));
  if (header.tools === undefined) checks.push(warn('tools', 'Sans liste d’outils, l’agent hérite de tous les tiens. Un relecteur n’a pas besoin d’écrire : donne-lui le minimum (moindre privilège).'));
  else if (typeof header.tools !== 'string' && !Array.isArray(header.tools)) checks.push(fail('tools', 'Une liste séparée par des virgules : « Read, Grep, Glob ».'));
  else checks.push(ok('tools', Array.isArray(header.tools) ? header.tools.join(', ') : header.tools));
  if (body.trim().split(/\s+/).length < 25) checks.push(fail('Consigne système', 'Le corps est la consigne de l’agent : son rôle, sa méthode, le format de son rapport.'));
  else checks.push(ok('Consigne système'));
  checks.push(secretCheck(text));
  return checks;
}

// ── Scripts (relecture, sans exécution) ────────────────────────────────────────────────────────────────

const READS_STDIN = /\$\(cat\)|\bcat\s*(-\s*)?(\||$)|\bjq\b|\bread\s+-r|php:\/\/stdin|\bSTDIN\b|sys\.stdin|process\.stdin|readFileSync\(0|\/dev\/stdin/m;

function hookScript(text: string): FileCheck[] {
  const checks: FileCheck[] = [];
  checks.push(/^#!/.test(text) ? ok('Shebang', text.split('\n')[0]) : warn('Shebang', 'Commence par « #!/usr/bin/env bash » (ou php, python3…) et rends le fichier exécutable.'));
  checks.push(READS_STDIN.test(text) ? ok('Lit l’événement sur l’entrée standard') : fail('Lit l’événement sur l’entrée standard', 'Claude Code envoie l’événement en JSON sur l’entrée standard (outil, paramètres…) : ton script doit le lire.'));
  const blocks = /exit\s*\(?\s*2\b/.test(text) || /permissionDecision["']?\s*[:=]\s*["']deny/.test(text) || /"decision"\s*:\s*"block"/.test(text);
  checks.push(blocks ? ok('Sait bloquer') : fail('Sait bloquer', 'Pour refuser une action, un hook sort avec le code 2 (le message sur la sortie d’erreur est montré à Claude), ou renvoie une décision « deny » en JSON.'));
  checks.push(/>&2|1>&2|STDERR|stderr|error_log/.test(text) ? ok('Explique le refus') : warn('Explique le refus', 'Écris la raison du refus sur la sortie d’erreur (echo "…" >&2) : Claude la lit et peut corriger sa trajectoire.'));
  checks.push(secretCheck(text));
  return checks;
}

function headlessScript(text: string): FileCheck[] {
  const checks: FileCheck[] = [];
  checks.push(/^#!/.test(text) ? ok('Shebang') : warn('Shebang', 'Commence par « #!/usr/bin/env bash ».'));
  checks.push(/\bset -[a-z]*e[a-z]*\b|set -o errexit/.test(text) ? ok('S’arrête à la première erreur') : warn('S’arrête à la première erreur', '« set -euo pipefail » : sans lui, une étape qui échoue passe inaperçue et la suite travaille sur du vide.'));
  checks.push(/\bclaude\b[^\n]*(\s-p\b|--print\b)/.test(text) ? ok('Mode non interactif', 'claude -p') : fail('Mode non interactif', 'Un script appelle « claude -p "…" » : la réponse sort sur la sortie standard, sans session interactive.'));
  checks.push(/--output-format[ =](json|stream-json)/.test(text) ? ok('Sortie structurée') : warn('Sortie structurée', '« --output-format json » donne une réponse que ton script peut lire de façon fiable (avec jq), plutôt que du texte libre.'));
  checks.push(/--allowedTools|--allowed-tools|--permission-mode|--disallowedTools|--disallowed-tools/.test(text) ? ok('Permissions explicites') : warn('Permissions explicites', 'Sans personne pour confirmer, précise les outils autorisés (--allowedTools) : le minimum nécessaire.'));
  checks.push(secretCheck(text));
  return checks;
}

// ── .mcp.json, plugin.json ─────────────────────────────────────────────────────────────────────────────

function mcpJson(text: string): FileCheck[] {
  const parsed = parseJson(text);
  if (parsed.error) return [fail('JSON valide', parsed.error)];
  if (!isObject(parsed.value) || !isObject(parsed.value.mcpServers)) return [fail('JSON valide', 'Attendu : { "mcpServers": { "nom": { … } } }.')];
  const checks: FileCheck[] = [ok('JSON valide')];
  const servers = Object.entries(parsed.value.mcpServers);
  if (servers.length === 0) checks.push(fail('Au moins un serveur'));
  for (const [name, srv] of servers) {
    const label = `Serveur « ${name} »`;
    if (!/^[A-Za-z0-9_-]+$/.test(name)) {
      checks.push(fail(label, 'Nom en lettres, chiffres, tirets et soulignés : il apparaît dans le nom des outils (mcp__nom__outil).'));
      continue;
    }
    if (!isObject(srv)) {
      checks.push(fail(label, 'Un objet est attendu.'));
      continue;
    }
    const type = srv.type ?? 'stdio';
    if (type === 'stdio') {
      if (typeof srv.command !== 'string' || !srv.command) checks.push(fail(label, 'Un serveur local (stdio) a une « command ».'));
      else if (srv.args !== undefined && (!Array.isArray(srv.args) || srv.args.some((a) => typeof a !== 'string'))) checks.push(fail(label, '« args » est une liste de chaînes.'));
      else checks.push(ok(label, `local : ${srv.command}`));
    } else if (type === 'http' || type === 'sse') {
      if (typeof srv.url !== 'string' || !/^https?:\/\//.test(srv.url)) checks.push(fail(label, 'Un serveur distant a une « url » http(s).'));
      else checks.push(ok(label, `distant : ${srv.url}`));
    } else checks.push(warn(label, `type « ${String(type)} » inconnu de ce vérificateur.`));
    const env = isObject(srv.env) ? srv.env : {};
    const literal = Object.entries(env).filter(([k, v]) => /key|token|secret|password/i.test(k) && typeof v === 'string' && !/^\$\{[A-Z0-9_]+(:-[^}]*)?\}$/.test(v));
    if (literal.length) checks.push(fail(`${label} : secrets`, `${literal.map(([k]) => k).join(', ')} en clair : écris « \${NOM_DE_VARIABLE} », la valeur reste dans ton environnement. Ce fichier est fait pour être commité.`));
  }
  checks.push(secretCheck(text));
  return checks;
}

function pluginJson(text: string): FileCheck[] {
  const parsed = parseJson(text);
  if (parsed.error) return [fail('JSON valide', parsed.error)];
  if (!isObject(parsed.value)) return [fail('JSON valide', 'Un objet est attendu.')];
  const p = parsed.value;
  const checks: FileCheck[] = [ok('JSON valide')];
  checks.push(typeof p.name === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.name) ? ok('name', p.name) : fail('name', 'Obligatoire, en minuscules et tirets : il sert d’espace de noms à tes commandes (/nom:commande).'));
  if (p.version !== undefined) checks.push(typeof p.version === 'string' && /^\d+\.\d+\.\d+/.test(p.version) ? ok('version', p.version) : fail('version', 'Au format 1.2.3 (versionnage sémantique).'));
  else checks.push(warn('version', 'Ajoute une version (1.0.0) : elle indique quand une mise à jour est disponible.'));
  checks.push(typeof p.description === 'string' && p.description.length >= 10 ? ok('description') : warn('description', 'Une phrase qui dit à quoi sert le plugin.'));
  checks.push(secretCheck(text));
  return checks;
}

// ── Point d'entrée ─────────────────────────────────────────────────────────────────────────────────────

export function checkAtelierFile(kind: CheckerKind, text: string, opts: CheckOptions = {}): FileCheck[] {
  if (text.length > MAX_FILE) return [fail('Taille', `${text.length} caractères : ${MAX_FILE} au plus.`)];
  if (!text.trim()) return [fail('Fichier rempli', 'Colle le contenu de ton fichier.')];
  switch (kind) {
    case 'claude-md':
      return claudeMd(text);
    case 'settings-json':
      return settingsJson(text, opts);
    case 'skill-md':
      return skillMd(text, opts);
    case 'command-md':
      return commandMd(text);
    case 'agent-md':
      return agentMd(text, opts);
    case 'hook-script':
      return hookScript(text);
    case 'headless-script':
      return headlessScript(text);
    case 'mcp-json':
      return mcpJson(text);
    case 'plugin-json':
      return pluginJson(text);
    case 'modelfile':
      return modelfile(text);
    case 'eval-suite':
      return evalSuite(text);
    case 'retrieval-eval':
      return retrievalEval(text);
    case 'tool-schema':
      return toolSchema(text, opts.calls);
    case 'attack-suite':
      return attackSuite(text);
    case 'jsonl-dataset':
      return jsonlDataset(text);
  }
}
