// Messages de gcc, de l'éditeur de liens, d'ASan, d'UBSan et de LSan, traduits en une phrase claire. Aucun ne dit
// comment corriger : ils disent ce qui s'est passé, et où.

/** Les messages de gcc les plus courants ; les autres restent tels quels. */
const COMPILE_MESSAGES = [
  [/^expected '(.+)' before '(.+)' token$/, '« $1 » attendu avant « $2 »'],
  [/^expected '(.+)' before (?:numeric|string) constant$/, '« $1 » attendu avant une constante'],
  [/^expected '(.+)' at end of input$/, '« $1 » attendu avant la fin du fichier (accolade fermante manquante ?)'],
  [/^expected declaration or statement at end of input$/, 'fin de fichier atteinte trop tôt (accolade fermante manquante ?)'],
  [/^expected expression before '(.+)' token$/, 'expression attendue avant « $1 »'],
  [/^expected '(.+)', '(.+)' or '(.+)' before '(.+)'(?: token)?$/, '« $1 », « $2 » ou « $3 » attendu avant « $4 »'],
  [/^expected '(.+)' or '(.+)' before '(.+)'(?: token)?$/, '« $1 » ou « $2 » attendu avant « $3 »'],
  [/^'(.+)' undeclared \(first use in this function\)$/, '« $1 » n’est pas déclaré'],
  [/^implicit declaration of function '(.+?)'.*$/, 'la fonction « $1 » n’est pas déclarée (en-tête manquant, ou faute dans le nom ?)'],
  [/^unknown type name '(.+?)'.*$/, 'type inconnu : « $1 » (en-tête manquant ?)'],
  [/^too few arguments to function '(.+)'$/, 'pas assez d’arguments pour la fonction « $1 »'],
  [/^too many arguments to function '(.+)'$/, 'trop d’arguments pour la fonction « $1 »'],
  [/^conflicting types for '(.+?)'(?:;.*)?$/, 'la définition de « $1 » ne correspond pas à sa déclaration'],
  [/^redefinition of '(.+)'$/, '« $1 » est déjà défini'],
  [/^control reaches end of non-void function$/, 'la fonction peut se terminer sans return'],
  [/^'return' with no value, in function returning non-void$/, 'return sans valeur dans une fonction qui doit en rendre une'],
  [
    /^initialization of '(.+)' from '(.+)' makes (?:pointer from integer|integer from pointer) without a cast$/,
    'on initialise un « $1 » avec un « $2 » : un entier n’est pas un pointeur',
  ],
  [
    /^assignment to '(.+)' from '(.+)' makes (?:pointer from integer|integer from pointer) without a cast$/,
    'on affecte un « $2 » à un « $1 » : un entier n’est pas un pointeur',
  ],
  [
    /^returning '(.+)' from a function with return type '(.+)' makes (?:pointer from integer|integer from pointer) without a cast$/,
    'la fonction rend un « $1 » au lieu d’un « $2 » : un entier n’est pas un pointeur',
  ],
  [
    /^passing argument (\d+) of '(.+)' makes (?:pointer from integer|integer from pointer) without a cast$/,
    'l’argument $1 de « $2 » n’a pas le bon type : un entier n’est pas un pointeur',
  ],
  [/^passing argument (\d+) of '(.+)' from incompatible pointer type$/, 'l’argument $1 de « $2 » est un pointeur d’un autre type'],
  [/^(?:initialization of|assignment to) '(.+)' from incompatible pointer type '(.+)'$/, 'pointeurs de types différents : « $1 » et « $2 »'],
  [/^'(.+)' has no member named '(.+?)'.*$/, '« $1 » n’a pas de champ « $2 »'],
  [
    /^request for member '(.+)' in something not a structure or union$/,
    '« $1 » demandé sur une valeur qui n’est pas une structure (avec un pointeur, on écrit ->)',
  ],
  [/^'(.+)' is a pointer; did you mean to use '->'\?$/, '« $1 » est un pointeur : on atteint un champ avec ->'],
  [/^invalid type argument of (?:unary )?'(.+)' \(have '(.+)'\)$/, '« $1 » ne s’applique pas à une valeur de type « $2 »'],
  [/^assignment of read-only (?:location|variable|parameter) '(.+)'$/, '« $1 » est const : on ne peut pas le modifier'],
  [/^lvalue required as left operand of assignment$/, 'le côté gauche de = doit être une variable'],
  [/^unused variable '(.+)'$/, 'variable « $1 » jamais utilisée'],
  [/^unused parameter '(.+)'$/, 'paramètre « $1 » jamais utilisé'],
  [/^'(.+)' (?:is|may be) used uninitialized$/, '« $1 » peut être lu avant d’avoir reçu une valeur'],
  [
    /^comparison of integer expressions of different signedness: '(.+)' and '(.+)'$/,
    'comparaison d’un entier signé et d’un entier non signé (« $1 » et « $2 »)',
  ],
  [/^suggest parentheses around assignment used as truth value$/, '= utilisé comme condition : voulais-tu écrire == ?'],
  [/^(.+): No such file or directory$/, 'fichier introuvable : $1'],
];

export function translateCompileMessage(message) {
  // Le détail de types « uint32_t {aka unsigned int} » alourdit la phrase sans l'éclairer.
  const text = message.replace(/ \{aka '[^']*'\}/g, '').replace(/[‘’]/g, "'");
  for (const [re, fr] of COMPILE_MESSAGES) if (re.test(text)) return text.replace(re, fr);
  return text;
}

const base = (path) => path.replace(/^\.\//, '');

/**
 * Sortie de gcc (« fichier:ligne:colonne: error: message », la même d'une version à l'autre), de l'assembleur et de
 * l'éditeur de liens.
 * @returns {{ errors: {file: string, line: number, message: string}[], warnings: {file: string, line: number, message: string}[] }}
 */
export function parseCompilerOutput(text) {
  const errors = [];
  const warnings = [];
  const seen = new Set();
  const add = (list, file, line, message) => {
    const key = `${file}:${line}:${message}`;
    if (seen.has(key) || list.length >= 20) return;
    seen.add(key);
    list.push({ file, line, message });
  };
  for (const line of text.split('\n')) {
    const c = line.match(/^([\w./-]+\.[chs]):(\d+):(?:\d+:)? (error|fatal error|warning): (.*)$/);
    if (c) {
      add(c[3] === 'warning' ? warnings : errors, base(c[1]), Number(c[2]), translateCompileMessage(c[4]));
      continue;
    }
    let m = line.match(/^([\w./-]+\.s):(\d+): Error: (.*)$/);
    if (m) {
      add(errors, base(m[1]), Number(m[2]), translateAssemblerMessage(m[3]));
      continue;
    }
    m = line.match(/undefined reference to [`'](.+)'$/);
    if (m) {
      add(errors, '', 0, `la fonction ou la variable « ${m[1]} » est utilisée, mais n’est définie dans aucun fichier (éditeur de liens)`);
      continue;
    }
    m = line.match(/multiple definition of [`'](\w+)'/);
    if (m)
      add(
        errors,
        '',
        0,
        m[1] === 'main'
          ? 'ton fichier définit main, or les tests ont déjà le leur : retire-le (éditeur de liens)'
          : `« ${m[1]} » est défini dans deux fichiers (éditeur de liens)`,
      );
  }
  return { errors, warnings };
}

function translateAssemblerMessage(message) {
  return message
    .replace(/^no such instruction: [`'](.+)'$/, 'instruction inconnue : « $1 »')
    .replace(/^operand size mismatch for [`'](.+)'$/, 'les opérandes de « $1 » n’ont pas la même taille')
    .replace(/^operand type mismatch for [`'](.+)'$/, 'opérandes refusés par « $1 »')
    .replace(/^number of operands mismatch for [`'](.+)'$/, 'nombre d’opérandes incorrect pour « $1 »')
    .replace(/^too many memory references for [`'](.+)'$/, '« $1 » : un seul des deux opérandes peut être en mémoire')
    .replace(/^ambiguous operand size for [`'](.+)'$/, '« $1 » : taille inconnue, écris BYTE PTR, WORD PTR, DWORD PTR ou QWORD PTR')
    .replace(/^symbol [`'](.+)' is already defined$/, 'l’étiquette « $1 » est définie deux fois')
    .replace(/^junk [`'](.+)' after expression$/, '« $1 » en trop dans l’instruction');
}

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

/**
 * Première ligne du code (ni bibliothèque, ni testeur) dans une pile d'appels d'ASan : « (pile.c, ligne 14) ».
 * Les fichiers de l'exercice ont un chemin sous /src/ ; ceux des tests ne sont montrés que si rien d'autre n'y est.
 */
function location(stack) {
  const frames = [...stack.matchAll(/^\s*#\d+ 0x[0-9a-f]+ in \S+ (?:\S*\/src\/|\.\/)?([\w./-]+\.[cs]):(\d+)/gm)].filter(
    ([line, file]) => !file.startsWith('/') && !file.startsWith('..') && !/libsanitizer|sysdeps|epreuve\.c/.test(line),
  );
  const own = frames.find(([, file]) => !file.startsWith('tests/')) ?? frames[0];
  return own ? { file: own[1], line: Number(own[2]) } : undefined;
}

const at = (l) => (l ? ` (${l.file}, ligne ${l.line})` : '');

/**
 * Rapport d'ASan ou de LSan : la faute, en une phrase.
 * @returns {{ kind: string, message: string } | undefined}
 */
export function explainSanitizer(report) {
  const head = report.match(/ERROR: (?:Address|Leak)Sanitizer: (.*)/)?.[1];
  if (!head) return undefined;
  const [first = '', ...others] = report.split(/^(?:freed by|previously allocated by|allocated by).*$/m);
  const where = location(first);
  const access = report.match(/^(READ|WRITE) of size (\d+)/m);
  const verb = access ? (access[1] === 'READ' ? 'lit' : 'écrit') : 'accède à';
  const what = access ? `${verb} ${plural(Number(access[2]), 'octet')}` : 'accède à la mémoire';
  const region = report.match(/is located (\d+) bytes (inside of|after|before|to the right of|to the left of) (\d+)-byte region/);
  const side = region && (/after|right/.test(region[2]) ? 'après' : /before|left/.test(region[2]) ? 'avant' : 'dans');
  const gap = region && Number(region[1]) > 0 && side !== 'dans' ? `${plural(Number(region[1]), 'octet')} ` : 'juste ';
  if (/^detected memory leaks/.test(head)) {
    const total = report.match(/SUMMARY: \w+: (\d+) byte\(s\) leaked in (\d+) allocation/);
    const alloc = location(report);
    return {
      kind: 'leak',
      message: `Fuite de mémoire : ${plural(Number(total?.[1] ?? 0), 'octet')} (${plural(Number(total?.[2] ?? 1), 'bloc')}) jamais ${Number(total?.[1]) > 1 ? 'libérés' : 'libéré'}${alloc ? `, ${Number(total?.[2]) > 1 ? 'blocs demandés' : 'bloc demandé'} dans ${alloc.file}, ligne ${alloc.line}` : ''}.`,
    };
  }
  if (/^heap-buffer-overflow/.test(head))
    return {
      kind: 'heap-overflow',
      message: `Débordement : ton code ${what} ${region ? `${gap}${side} un bloc de ${plural(Number(region[3]), 'octet')} obtenu par malloc` : 'hors d’un bloc obtenu par malloc'}${at(where)}.`,
    };
  if (/^heap-use-after-free/.test(head)) {
    const freed = location(others[0] ?? '');
    return {
      kind: 'use-after-free',
      message: `Bloc déjà libéré : ton code ${what} dans un bloc rendu par free${freed ? ` à la ligne ${freed.line} de ${freed.file}` : ''}${at(where)}.`,
    };
  }
  if (/^attempting double-free/.test(head)) return { kind: 'double-free', message: `Double libération : ce bloc a déjà été rendu par free${at(where)}.` };
  if (/^attempting free on address/.test(head))
    return { kind: 'bad-free', message: `free reçoit une adresse qui ne vient pas de malloc (ou qui n’est pas le début du bloc)${at(where)}.` };
  if (/^stack-overflow/.test(head))
    return {
      kind: 'stack',
      message: `Récursion trop profonde : la pile d'appels est épuisée${at(where)}. Vérifie que chaque appel se rapproche du cas de base.`,
    };
  if (/^stack-(?:buffer-(?:over|under)flow)|^dynamic-stack-buffer-overflow/.test(head)) {
    const variable = report.match(/'([^']+)'(?: \(line \d+\))? <== Memory access/)?.[1];
    return {
      kind: 'stack-buffer',
      message: `Débordement : ton code ${what} hors ${variable ? `du tableau « ${variable} »` : 'd’un tableau local'}${at(where)}.`,
    };
  }
  if (/^global-buffer-overflow/.test(head)) {
    const variable = report.match(/(?:after|before|right of|left of) global variable '([^']+)'/)?.[1];
    return {
      kind: 'global-buffer',
      message: `Débordement : ton code ${what} hors ${variable ? `de la variable globale « ${variable} »` : 'd’une variable globale'}${at(where)}.`,
    };
  }
  if (/^stack-use-after-(?:return|scope)/.test(head))
    return { kind: 'dangling', message: `Adresse périmée : ton code ${what} dans une variable locale qui n’existe plus${at(where)}.` };
  if (/^(?:SEGV|BUS|unknown-crash)/.test(head)) {
    const address = report.match(/on unknown address 0x([0-9a-f]+)/)?.[1];
    const nul = address !== undefined && parseInt(address, 16) < 4096;
    return {
      kind: nul ? 'null' : 'segfault',
      message: nul
        ? `Pointeur NULL : ton code utilise une adresse nulle (ou presque)${at(where)}.`
        : `Accès interdit : ton code utilise une adresse qui ne lui appartient pas (erreur de segmentation)${at(where)}.`,
    };
  }
  if (/^FPE/.test(head)) return { kind: 'division', message: `Division entière par zéro, ou quotient trop grand${at(where)}.` };
  if (/memcpy-param-overlap|strcpy-param-overlap/.test(head))
    return { kind: 'overlap', message: `Les zones source et destination de la copie se chevauchent${at(where)}.` };
  if (/^negative-size-param/.test(head)) return { kind: 'negative-size', message: `Une taille négative est passée à une fonction de copie${at(where)}.` };
  return { kind: 'memory-error', message: `Erreur de mémoire${at(where)} : ${head.split(' on address')[0]}.` };
}

const UNDEFINED = [
  [/^signed integer overflow: (.+) cannot be represented in type '(.+)'$/, 'overflow', 'débordement d’un entier signé, $1 ne tient pas dans un « $2 »'],
  [/^negation of (.+) cannot be represented in type '(.+?)'.*$/, 'overflow', 'débordement d’un entier signé, l’opposé de $1 ne tient pas dans un « $2 »'],
  [/^division of (.+) by -1 cannot be represented in type '(.+)'$/, 'overflow', 'débordement d’un entier signé, $1 / -1 ne tient pas dans un « $2 »'],
  [/^division by zero$/, 'division', 'division par zéro'],
  [/^shift exponent (.+) is too large for (\d+)-bit type '(.+)'$/, 'shift', 'décalage de $1 bits sur un « $3 », qui n’en a que $2'],
  [/^shift exponent (.+) is negative$/, 'shift', 'décalage d’un nombre négatif de bits ($1)'],
  [
    /^left shift of (.+) by (.+) places cannot be represented in type '(.+)'$/,
    'shift',
    'décalage à gauche de $1 par $2, le résultat ne tient pas dans un « $3 » (signé)',
  ],
  [/^left shift of negative value (.+)$/, 'shift', 'décalage à gauche d’une valeur négative ($1)'],
  [/^index (.+) out of bounds for type '(.+)'$/, 'bounds', 'indice $1 hors du tableau (« $2 »)'],
  [/^(load of|store to|member access within|member call on) null pointer of type '(.+)'$/, 'null', 'pointeur NULL utilisé (« $2 »)'],
  [/^applying (?:zero|non-zero) offset .*null pointer$/, 'null', 'calcul d’adresse à partir d’un pointeur NULL'],
  [/^null pointer passed as argument (\d+), which is declared to never be null$/, 'null', 'pointeur NULL passé en argument $1 d’une fonction qui le refuse'],
  [
    /^(?:load of|store to|member access within) misaligned address 0x[0-9a-f]+ for type '(.+?)', which requires (\d+) byte alignment$/,
    'align',
    'adresse mal alignée pour un « $1 » (multiple de $2 attendu)',
  ],
  [/^load of value (.+), which is not a valid value for type '(.+)'$/, 'value', 'valeur $1 impossible pour un « $2 »'],
  [/^pointer index expression with base .*$/, 'bounds', 'calcul d’adresse hors limites'],
  [/^execution reached an unreachable program point$/, 'unreachable', 'exécution arrivée à un endroit déclaré impossible'],
  [/^variable length array bound evaluates to non-positive value (.+)$/, 'bounds', 'tableau de taille $1'],
];

/** Dernière erreur d'UBSan dans ce que le test a affiché (« bits.c:7:12: runtime error: … »), et la sortie sans elle. */
export function explainUndefined(printed) {
  const all = [...printed.matchAll(/^(?:\.\/)?([\w./-]+\.[ch]):(\d+):\d+: runtime error: (.*)$/gm)];
  const m = all.at(-1);
  if (!m) return undefined;
  const [, file, line, text] = m;
  const known = UNDEFINED.find(([re]) => re.test(text));
  const detail = known ? text.replace(known[0], known[2]) : text;
  return {
    kind: known ? known[1] : 'undefined',
    message: `Comportement indéfini : ${detail} (${file}, ligne ${line}).`,
    printed: printed.slice(0, m.index),
  };
}
