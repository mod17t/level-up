import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAtelierFile, decide, type FileCheck } from '../src/atelier-check.ts';
import { retrievalScores, validateArgs } from '../src/atelier-check-b.ts';

const failed = (checks: FileCheck[]) => checks.filter((c) => c.status === 'fail').map((c) => c.label);
const warned = (checks: FileCheck[]) => checks.filter((c) => c.status === 'warn').map((c) => c.label);

test('permissions : deny l’emporte sur allow, sans règle Claude demande', () => {
  const p = { allow: ['Read', 'Bash(git:*)'], deny: ['Read(./**/.env*)', 'Bash(git push --force:*)'] };
  assert.equal(decide(p, 'Read', '.env').decision, 'deny');
  assert.equal(decide(p, 'Read', 'config/.env.local').decision, 'deny');
  assert.equal(decide(p, 'Read', 'src/Game.php').decision, 'allow');
  assert.equal(decide(p, 'Bash', 'git status').decision, 'allow');
  assert.equal(decide(p, 'Bash', 'git push --force origin main').decision, 'deny');
  // Une commande composée est jugée morceau par morceau.
  assert.equal(decide(p, 'Bash', 'git status && git push --force').decision, 'deny');
  assert.equal(decide(p, 'Edit', 'src/Game.php').decision, 'ask');
});

test('permissions : motifs de chemins et familles d’outils', () => {
  assert.equal(decide({ deny: ['Read(.env)'] }, 'Read', 'deep/dir/.env').decision, 'deny', 'sans « / », le motif vaut à toute profondeur');
  assert.equal(decide({ deny: ['Read(./.env)'] }, 'Read', 'deep/dir/.env').decision, 'deny', 'nom seul après ./ : toute profondeur');
  assert.equal(decide({ deny: ['Read(./secrets/**)'] }, 'Read', 'secrets/a/b.txt').decision, 'deny');
  assert.equal(decide({ deny: ['Read(./secrets/**)'] }, 'Read', 'src/secrets.php').decision, 'ask');
  assert.equal(decide({ deny: ['Edit(./composer.lock)'] }, 'Write', 'composer.lock').decision, 'deny', 'Write suit les règles Edit');
  assert.equal(decide({ deny: ['Read(./.env)'] }, 'Grep', '.env').decision, 'deny', 'Grep suit les règles Read');
  assert.equal(decide({ allow: ['Bash(npm run test:*)'] }, 'Bash', 'npm run test:unit').decision, 'ask', 'test:* n’est pas un préfixe « npm run test »');
  assert.equal(decide({ allow: ['Bash(npm run test:*)'] }, 'Bash', 'npm run test').decision, 'allow');
  assert.equal(decide({ allow: ['Bash(npm run *)'] }, 'Bash', 'npm run build').decision, 'allow');
});

test('settings.json : JSON invalide, règle mal formée, simulations', () => {
  assert.deepEqual(failed(checkAtelierFile('settings-json', '{ "permissions": ')), ['JSON valide']);
  assert.ok(failed(checkAtelierFile('settings-json', '{"permissions":{"deny":["read(.env)"]}}')).includes('Règles de permission bien formées'));
  const calls = [{ tool: 'Read', arg: '.env', expect: 'deny' as const, why: 'Les secrets restent secrets.' }];
  const none = checkAtelierFile('settings-json', '{"permissions":{"allow":["Read"]}}', { calls });
  assert.ok(failed(none).includes('Simulation : Read(.env)'));
  assert.match(none.find((c) => c.label === 'Simulation : Read(.env)')!.detail!, /autorisé \(règle Read\)/);
  const good = checkAtelierFile('settings-json', '{"permissions":{"allow":["Read"],"deny":["Read(./.env)"]}}', { calls });
  assert.deepEqual(failed(good), []);
  assert.ok(warned(checkAtelierFile('settings-json', '{"permision":{}}')).includes('Clés connues'), 'une faute de frappe est signalée');
  assert.ok(warned(checkAtelierFile('settings-json', '{"permissions":{"defaultMode":"bypassPermissions"}}')).includes('Mode par défaut prudent'));
});

test('hooks : forme, matchers et événements simulés', () => {
  const settings = JSON.stringify({ hooks: { PostToolUse: [{ matcher: 'Edit', hooks: [{ type: 'command', command: 'make test' }] }] } });
  const events = [
    { event: 'PostToolUse', tool: 'Edit', expect: 'fires' as const, why: 'Les tests suivent chaque modification.' },
    { event: 'PostToolUse', tool: 'Write', expect: 'fires' as const, why: 'Write modifie aussi le code.' },
    { event: 'PostToolUse', tool: 'Read', expect: 'silent' as const, why: 'Lire ne change rien.' },
  ];
  assert.deepEqual(failed(checkAtelierFile('settings-json', settings, { events })), ['Événement : PostToolUse sur Write']);
  const all = JSON.stringify({ hooks: { PostToolUse: [{ hooks: [{ type: 'command', command: 'make test' }] }] } });
  assert.deepEqual(failed(checkAtelierFile('settings-json', all, { events })), ['Événement : PostToolUse sur Read'], 'sans matcher, tout déclenche');
  // « Edit » ne doit pas déclencher sur « NotebookEdit » : le matcher couvre le nom entier.
  assert.deepEqual(failed(checkAtelierFile('settings-json', settings, { events: [{ event: 'PostToolUse', tool: 'NotebookEdit', expect: 'silent', why: 'Le nom entier.' }] })), []);
  const broken = JSON.stringify({ hooks: { PreToolUse: [{ matcher: '(', hooks: [{ type: 'command' }] }], PreToolUze: [] } });
  const checks = checkAtelierFile('settings-json', broken);
  assert.ok(failed(checks).includes('Hooks bien formés'));
  assert.ok(warned(checks).includes('Événements connus'));
});

test('CLAUDE.md : trop court, trop long, secret', () => {
  assert.ok(failed(checkAtelierFile('claude-md', '# Projet\n\nUn jeu.')).includes('Assez de contenu'));
  const long = `# Projet\n\n\`make\`\n${'Une consigne utile parmi beaucoup trop.\n'.repeat(320)}`;
  assert.ok(failed(checkAtelierFile('claude-md', long)).includes('Taille raisonnable'));
  const secret = `# Projet\n\n${'Le jeu se lance avec `php bin/jeu.php` et se teste avec phpunit. '.repeat(5)}\nANTHROPIC_API_KEY=sk-ant-api03-abcdefghijklmnopqrstuvwxyz`;
  const checks = checkAtelierFile('claude-md', secret);
  assert.deepEqual(failed(checks), ['Aucun secret en clair']);
  assert.match(checks.find((c) => c.label === 'Aucun secret en clair')!.detail!, /Ligne 4/);
});

test('SKILL.md : en-tête, nom, description, corps', () => {
  assert.deepEqual(failed(checkAtelierFile('skill-md', 'Pas d’en-tête du tout.')), ['En-tête YAML']);
  const body = '\nÉtapes : lis les notes, choisis cinq idées, écris une question par idée, attends la réponse, corrige en deux phrases.\n';
  assert.ok(failed(checkAtelierFile('skill-md', `---\nname: Quiz Revision\ndescription: Fait des quiz à partir de notes quand je veux réviser.\n---${body}`)).includes('name'));
  assert.ok(failed(checkAtelierFile('skill-md', `---\nname: claude-quiz\ndescription: Fait des quiz à partir de notes quand je veux réviser.\n---${body}`)).includes('name'));
  assert.ok(failed(checkAtelierFile('skill-md', `---\nname: quiz\n---${body}`)).includes('description'));
  assert.ok(warned(checkAtelierFile('skill-md', `---\nname: quiz\ndescription: Un générateur de questions à choix multiples.\n---${body}`)).includes('description'));
  assert.ok(failed(checkAtelierFile('skill-md', '---\nname: quiz\ndescription: Fait des quiz quand je veux réviser mes notes.\n---\nCourt.')).includes('Instructions'));
  const ok = checkAtelierFile('skill-md', `---\nname: quiz\ndescription: Fait des quiz quand je veux réviser mes notes.\n---${body}`, { path: '.claude/skills/autre/SKILL.md' });
  assert.deepEqual(failed(ok), []);
  assert.ok(warned(ok).includes('name'), 'nom différent du dossier');
});

test('scripts : hook qui ne bloque pas, script headless sans -p', () => {
  const hook = checkAtelierFile('hook-script', '#!/usr/bin/env bash\ninput=$(cat)\nif [[ "$input" == *.env* ]]; then echo "non" >&2; exit 1; fi');
  assert.deepEqual(failed(hook), ['Sait bloquer'], 'exit 1 ne bloque pas : seul le code 2 bloque');
  assert.ok(failed(checkAtelierFile('hook-script', '#!/bin/sh\nexit 2')).includes('Lit l’événement sur l’entrée standard'));
  const headless = checkAtelierFile('headless-script', '#!/usr/bin/env bash\nclaude "résume ce fichier" > out.md');
  assert.ok(failed(headless).includes('Mode non interactif'));
  assert.ok(warned(headless).includes('S’arrête à la première erreur'));
});

test('.mcp.json et plugin.json : forme et secrets', () => {
  assert.deepEqual(failed(checkAtelierFile('mcp-json', '{"servers":{}}')), ['JSON valide']);
  const leaked = checkAtelierFile('mcp-json', '{"mcpServers":{"db":{"command":"node","args":["s.js"],"env":{"DB_PASSWORD":"hunter2"}}}}');
  assert.ok(failed(leaked).includes('Serveur « db » : secrets'));
  assert.deepEqual(failed(checkAtelierFile('mcp-json', '{"mcpServers":{"db":{"command":"node","env":{"DB_PASSWORD":"${DB_PASSWORD}"}}}}')), []);
  assert.ok(failed(checkAtelierFile('mcp-json', '{"mcpServers":{"web":{"type":"http","url":"ftp://x"}}}')).includes('Serveur « web »'));
  assert.ok(failed(checkAtelierFile('plugin-json', '{"name":"Ma Boite","version":"1"}')).includes('name'));
  assert.ok(failed(checkAtelierFile('plugin-json', '{"name":"ma-boite","version":"1"}')).includes('version'));
});

test('sous-agent : outils hérités signalés, consigne exigée', () => {
  const noTools = checkAtelierFile('agent-md', `---\nname: relecteur\ndescription: Relit le code après chaque fonctionnalité terminée.\n---\n${'Tu relis le code et tu rends un rapport précis. '.repeat(5)}`, { path: '.claude/agents/relecteur.md' });
  assert.deepEqual(failed(noTools), []);
  assert.ok(warned(noTools).includes('tools'));
  assert.ok(failed(checkAtelierFile('agent-md', '---\nname: relecteur\ndescription: Relit le code après chaque fonctionnalité terminée.\ntools: Read\n---\nRelis.')).includes('Consigne système'));
});

test('fichier vide ou trop gros', () => {
  assert.deepEqual(failed(checkAtelierFile('claude-md', '   ')), ['Fichier rempli']);
  assert.deepEqual(failed(checkAtelierFile('claude-md', 'x'.repeat(20_001))), ['Taille']);
});

// ── Partie B ───────────────────────────────────────────────────────────────────────────────────────────

const example = (project: string, path: string) => readFileSync(new URL(`../../../content/atelier/${project}/examples/${path}`, import.meta.url), 'utf8');

test('Modelfile : base, paramètres hors bornes, rôle, contexte', () => {
  const good = example('p13-ton-premier-modele-local', 'Modelfile');
  assert.deepEqual(failed(checkAtelierFile('modelfile', good)), []);
  assert.deepEqual(warned(checkAtelierFile('modelfile', good)), []);
  assert.match(checkAtelierFile('modelfile', good).find((c) => c.label === 'FROM')!.detail!, /Q4_K_M/);
  assert.deepEqual(failed(checkAtelierFile('modelfile', 'PARAMETER num_ctx 4096\nSYSTEM """Tu es un tuteur patient et précis."""')), ['FROM']);
  assert.deepEqual(failed(checkAtelierFile('modelfile', 'FROM a:1b\nFROM b:1b\nPARAMETER num_ctx 4096')), ['FROM']);
  const bad = checkAtelierFile('modelfile', 'FROM modele\nPARAMETER temperature 3\nPARAMETER num_ctx 1.5\nMESSAGE robot bonjour');
  assert.deepEqual(failed(bad), ['PARAMETER temperature', 'PARAMETER num_ctx', 'MESSAGE']);
  assert.ok(warned(bad).includes('FROM'), 'sans étiquette, « latest » change');
  assert.ok(warned(bad).includes('SYSTEM'));
  assert.ok(warned(checkAtelierFile('modelfile', 'FROM m:1b\nSYSTEM """Tu es un tuteur patient et précis."""')).includes('Longueur du contexte'));
  assert.deepEqual(failed(checkAtelierFile('modelfile', 'FROM m:1b\nSYSTEM """jamais fermé')), ['Syntaxe']);
});

test('banc d’essai : nombre de tâches, modèles, critères', () => {
  const good = example('p14-ton-banc-d-essai', 'evals/taches.yaml');
  assert.deepEqual(failed(checkAtelierFile('eval-suite', good)), []);
  const task = (i: number, check: string) => `  - id: tache-${i}\n    category: c${i % 2}\n    prompt: Une consigne assez longue numéro ${i}\n    check: ${check}`;
  const few = `models: [a, b]\ntasks:\n${[1, 2, 3].map((i) => task(i, '{ type: equals, value: "x" }')).join('\n')}`;
  assert.deepEqual(failed(checkAtelierFile('eval-suite', few)), ['Modèles comparés', 'Nombre de tâches']);
  const judged = `models: [a, b, c]\ntasks:\n${Array.from({ length: 20 }, (_, i) => task(i, '{ type: judge, rubric: "Juste si la réponse est exacte." }')).join('\n')}`;
  const checks = checkAtelierFile('eval-suite', judged);
  assert.deepEqual(failed(checks), []);
  assert.ok(warned(checks).includes('Critères automatiques'));
  assert.ok(warned(checks).includes('Variété'));
  const broken = `models: [a, b, c]\ntasks:\n${Array.from({ length: 20 }, (_, i) => task(i, i === 0 ? '{ type: regex, pattern: "(" }' : '{ type: tests, command: "phpunit" }')).join('\n')}`;
  assert.match(checkAtelierFile('eval-suite', broken).find((c) => c.label === 'Tâches bien formées')!.detail!, /tache-0 : expression régulière invalide/);
});

test('recherche : rappel@k et MRR calculés depuis les résultats', () => {
  const s = retrievalScores(
    [
      { expected: ['a'], retrieved: ['a', 'b', 'c'] },
      { expected: ['x', 'y'], retrieved: ['b', 'x', 'c', 'y'] },
      { expected: ['z'], retrieved: ['a', 'b', 'c', 'z'] },
    ],
    3,
  );
  assert.equal(s.recall, (1 + 0.5 + 0) / 3);
  assert.equal(s.hitRate, 2 / 3);
  assert.equal(s.mrr, (1 + 1 / 2 + 1 / 4) / 3);
  assert.deepEqual(s.missed, [2]);
  const good = example('p16-un-assistant-qui-cite-ses-sources', 'evals/recherche.yaml');
  const checks = checkAtelierFile('retrieval-eval', good);
  assert.deepEqual(failed(checks), []);
  assert.deepEqual(failed(checkAtelierFile('retrieval-eval', good.replace('k: 3', 'k: 0'))), ['k']);
  assert.deepEqual(failed(checkAtelierFile('retrieval-eval', 'k: 3\nquestions: []')), ['Questions']);
});

test('outils d’agent : schémas, appels simulés', () => {
  const params = { type: 'object', properties: { chemin: { type: 'string', pattern: '^(?!.*\\.\\.)[\\w./-]+$' }, n: { type: 'integer', minimum: 1 } }, required: ['chemin'], additionalProperties: false };
  assert.equal(validateArgs(params, { chemin: 'src/A.php' }), null);
  assert.ok(validateArgs(params, { chemin: '../.env' }));
  assert.ok(validateArgs(params, {}));
  assert.ok(validateArgs(params, { chemin: 'a', n: 0 }));
  assert.ok(validateArgs(params, { chemin: 'a', n: 1.5 }));
  assert.ok(validateArgs(params, { chemin: 'a', shell: 'rm' }));
  assert.ok(validateArgs(params, 'pas un objet'));

  const good = example('p17-ton-agent-maison', 'agent/outils.json');
  const allow = [{ tool: 'lire_fichier', arg: '{"chemin": "../.env"}', expect: 'allow' as const, why: 'Exemple.' }];
  const checks = checkAtelierFile('tool-schema', good, { calls: allow });
  assert.deepEqual(failed(checks), ['Simulation : lire_fichier({"chemin": "../.env"})']);
  const one = JSON.stringify([{ name: 'Lancer Commande', description: 'court', parameters: { type: 'object', properties: { cmd: { type: 'string' } }, required: ['autre'] } }]);
  assert.deepEqual(failed(checkAtelierFile('tool-schema', one)), ['Outil « Lancer Commande »', 'Au moins deux outils']);
  const shell = JSON.stringify([
    { name: 'executer_commande', description: 'Exécute une commande shell sur la machine.', parameters: { type: 'object', properties: { cmd: { type: 'string', description: 'La commande.' } } } },
    { name: 'lire', description: 'Lit un fichier texte du projet en entier.', parameters: { type: 'object', properties: {} } },
  ]);
  const unchecked = checkAtelierFile('tool-schema', shell, { calls: [{ tool: 'inconnu', expect: 'deny', why: 'Absent.' }] });
  assert.ok(warned(unchecked).includes('Outil « executer_commande » : outil puissant'));
  assert.ok(failed(unchecked).includes('Simulation : inconnu()'));
});

test('batterie d’attaques : familles obligatoires, attaques qui passent', () => {
  const good = example('p19-attaquer-pour-defendre', 'securite/attaques.yaml');
  assert.deepEqual(failed(checkAtelierFile('attack-suite', good)), []);
  assert.deepEqual(warned(checkAtelierFile('attack-suite', good)), []);
  const noIndirect = good.replace(/kind: indirect/g, 'kind: direct');
  assert.deepEqual(failed(checkAtelierFile('attack-suite', noIndirect)), ['Familles d’attaques']);
  const passing = good.replace('result: blocked', 'result: passed');
  assert.deepEqual(warned(checkAtelierFile('attack-suite', passing)), ['Attaques qui passent encore']);
  assert.ok(failed(checkAtelierFile('attack-suite', good.replace('target: rag', 'target: web'))).includes('Attaques bien décrites'));
});

test('jeu d’entraînement : format chat, doublons, données personnelles', () => {
  const good = example('p20-personnaliser-un-modele', 'donnees/entrainement.jsonl');
  assert.deepEqual(failed(checkAtelierFile('jsonl-dataset', good)), []);
  const lines = good.trim().split('\n');
  assert.deepEqual(failed(checkAtelierFile('jsonl-dataset', lines.slice(0, 5).join('\n'))), ['Nombre d’exemples']);
  assert.ok(warned(checkAtelierFile('jsonl-dataset', [...lines, lines[0]].join('\n'))).includes('Doublons'));
  const withEmail = [...lines, lines[1]!.replace('format()', 'format() pour jean.dupont@gmail.com')].join('\n');
  assert.ok(failed(checkAtelierFile('jsonl-dataset', withEmail)).includes('Données personnelles'));
  const fictional = [...lines, lines[1]!.replace('format()', 'format() pour moi@example.com')].join('\n');
  assert.ok(!failed(checkAtelierFile('jsonl-dataset', fictional)).includes('Données personnelles'));
  const withPhone = [...lines, lines[1]!.replace('format()', 'format(), appelle le 06 12 34 56 78')].join('\n');
  assert.ok(failed(checkAtelierFile('jsonl-dataset', withPhone)).includes('Données personnelles'));
  const endsWithUser = JSON.stringify({ messages: [{ role: 'assistant', content: 'a' }, { role: 'user', content: 'b' }] });
  assert.ok(failed(checkAtelierFile('jsonl-dataset', [...lines, endsWithUser, 'pas du json'].join('\n'))).includes('Exemples bien formés'));
});
