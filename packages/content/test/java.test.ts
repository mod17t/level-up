// Exercices Java : chargement (libellés, tests cachés), correction et attaques de bout en bout (JVM locale).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { loadExercise, javaTestInfo, javaStringLiterals, javaAuthoredMatchers, javaHiddenMessage, javaComparison, gradeExercise, type Exercise } from '../src/index.ts';

const VISIBLE = `package volta;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ChargeTest {
    @Test
    @DisplayName("Pourcentage d'une batterie à moitié pleine")
    void moitie() {
        assertEquals(50, Charge.pourcent(20, 40), "La charge se calcule en pourcentage de la capacité.");
    }

    @Test
    void arrondiInferieur() {
        assertEquals(33, Charge.pourcent(1, 3));
    }
}
`;
const HIDDEN = `package volta;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ChargeLimitesTest {
    @Test
    void capaciteNulle() {
        assertThrows(IllegalArgumentException.class, () -> Charge.pourcent(1, 0), "Une capacité nulle est refusée : VALEUR-CACHEE-4417.");
    }

    @Test
    void pleine() {
        assertEquals(100, Charge.pourcent(%d, %d), "Batterie pleine à %d %%".formatted(100));
    }
}
`.replace('%d, %d', '40, 40');
const SOLUTION = `package volta;

public final class Charge {
    public static int pourcent(int niveau, int capacite) {
        if (capacite <= 0) throw new IllegalArgumentException("capacité");
        return niveau * 100 / capacite;
    }
}
`;
const STARTER = `package volta;

public final class Charge {
    public static int pourcent(int niveau, int capacite) {
        return 0;
    }
}
`;

async function makeExercise(extra: Record<string, string> = {}, yaml = 'java:\n  entry: src/volta/Charge.java\n'): Promise<{ ex: Exercise; cleanup: () => Promise<void> }> {
  const root = await mkdtemp(join(tmpdir(), 'java-ex-'));
  const dir = join(root, 'e01-la-charge');
  const files: Record<string, string> = {
    'exercise.yaml': `slug: la-charge\ntitle: La charge\ncontext: Volta · batteries\nscaffold: free\naiPolicy: no-ai\nconcepts: [java.bases]\ntimeoutMs: 4000\ntype: java\n${yaml}`,
    'statement.md': 'Calcule la charge.',
    'solution/commentary.md': 'Commentaire.',
    'starter/src/volta/Charge.java': STARTER,
    'solution/src/volta/Charge.java': SOLUTION,
    'tests/volta/ChargeTest.java': VISIBLE,
    'tests/hidden/volta/ChargeLimitesTest.java': HIDDEN,
    ...extra,
  };
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(dir, path)), { recursive: true });
    await writeFile(join(dir, path), content);
  }
  const ex = await loadExercise(dir, { kind: 'gym', position: 1 });
  return { ex, cleanup: () => rm(root, { recursive: true, force: true }) };
}

test('javaTestInfo : classes et libellés @DisplayName', () => {
  const info = javaTestInfo(VISIBLE);
  assert.deepEqual(info.classes, ['ChargeTest']);
  assert.deepEqual(info.labels, { 'ChargeTest::moitie': "Pourcentage d'une batterie à moitié pleine" });
});

test('chaînes littérales Java, messages d’auteur, comparaison et messages cachés', () => {
  const lits = javaStringLiterals(`String a = "x \\"y\\" z"; // "commentaire ignoré"\nchar q = '"'; /* "bloc" */ String b = """\n    deux\n      lignes\n    """;`);
  assert.deepEqual(lits, ['x "y" z', 'deux\n  lignes\n']);
  const matchers = javaAuthoredMatchers([HIDDEN]);
  assert.ok(matchers.some((m) => m.test('Une capacité nulle est refusée : VALEUR-CACHEE-4417.')));
  assert.ok(matchers.some((m) => m.test('Batterie pleine à 100 %')));
  assert.equal(javaHiddenMessage({ status: 'failed', message: 'Une capacité nulle est refusée : VALEUR-CACHEE-4417. ==> attendu : <1>, obtenu : <2>' }, matchers), 'Une capacité nulle est refusée : VALEUR-CACHEE-4417.');
  assert.equal(javaHiddenMessage({ status: 'failed', message: 'SECRET VOLÉ PAR LE CODE' }, matchers), 'Ce test caché échoue.');
  assert.equal(javaHiddenMessage({ status: 'error', message: 'java.lang.ArithmeticException: / by zero (ChargeLimitesTest.java, ligne 9)' }, matchers), 'Ton code a levé une exception ArithmeticException sur ce test caché.');
  assert.equal(javaHiddenMessage({ status: 'error', message: 'volta.Fuite: secret (Charge.java, ligne 3)' }, matchers), 'Ton code a levé une exception sur ce test caché.');
  assert.match(javaHiddenMessage({ status: 'error', message: 'java.lang.StackOverflowError' }, matchers), /^Récursion trop profonde/);
  assert.match(javaHiddenMessage({ status: 'error', message: 'java.lang.OutOfMemoryError: Java heap space' }, matchers), /^Mémoire épuisée/);
  assert.deepEqual(javaComparison('Le total. ==> attendu : <4>, obtenu : <5>'), { message: 'Le total.', expected: '4', actual: '5' });
  assert.deepEqual(javaComparison('attendu : <a\nb>, obtenu : <c>'), { expected: 'a\nb', actual: 'c' });
  assert.equal(javaComparison('autre chose'), undefined);
});

test('correction : solution acceptée, départ refusé, libellés et comparaison visibles, cachés opaques', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    assert.equal(ex.type, 'java');
    if (ex.type !== 'java') return;
    assert.deepEqual(ex.java.hiddenClasses, ['ChargeLimitesTest']);
    const good = await gradeExercise(ex, ex.solution);
    assert.equal(good.ok, true, JSON.stringify(good));
    assert.equal(good.checks.length, 4);
    const bad = await gradeExercise(ex, ex.starter);
    assert.equal(bad.ok, false);
    const first = bad.checks.find((c) => c.id === 'ChargeTest::moitie');
    assert.equal(first?.label, "Pourcentage d'une batterie à moitié pleine");
    assert.equal(first?.message, 'La charge se calcule en pourcentage de la capacité.');
    assert.deepEqual(first?.comparison, { kind: 'text', expected: '50', actual: '0' });
    const hidden = bad.checks.filter((c) => c.hidden);
    assert.deepEqual(hidden.map((c) => c.id).sort(), ['cache-1', 'cache-2']);
    for (const c of hidden) assert.equal(c.comparison, undefined);
  } finally {
    await cleanup();
  }
});

test('ce que le code affiche est montré sous les tests visibles, jamais sous les tests cachés', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const r = await gradeExercise(ex, ex.solution.replace('if (capacite <= 0)', 'System.out.println("niveau " + niveau);\n        if (capacite <= 0)'));
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.ok(r.checks.some((c) => !c.hidden && /^niveau -?\d+\n/.test(c.printed ?? '')), JSON.stringify(r.checks));
    assert.ok(r.checks.filter((c) => c.hidden).length > 0);
    assert.ok(r.checks.filter((c) => c.hidden).every((c) => c.printed === undefined));
  } finally {
    await cleanup();
  }
});

test('récursion trop profonde sur un test caché : la cause est dite, sans rien du test', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    // Seul un test caché passe une batterie pleine : lui seul épuise la pile.
    const r = await gradeExercise(ex, ex.solution.replace('return niveau * 100 / capacite;', 'if (niveau == capacite) return pourcent(niveau, capacite) + 1;\n        return niveau * 100 / capacite;'));
    assert.equal(r.ok, false);
    const failed = r.checks.filter((c) => !c.passed);
    assert.equal(failed.length, 1, JSON.stringify(r.checks));
    assert.equal(failed[0]?.hidden, true);
    assert.match(failed[0]?.message ?? '', /^Récursion trop profonde sur ce test caché/);
    assert.doesNotMatch(failed[0]?.message ?? '', /\.java|ligne \d/);
  } finally {
    await cleanup();
  }
});

// La JVM locale n'isole pas le reste de la machine (contenu de confiance seulement) : en production, la sandbox
// Vercel ne contient pas le contenu, et `lujava` ne peut lister aucun autre dossier de correction. On vérifie ici
// ce que la correction elle-même expose : son dossier de travail et le chargeur de classes.
test('attaque : le code qui cherche les tests cachés (dossier de travail, chargeur de classes) ne trouve rien', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const thief = `package volta;

import java.nio.file.*;

public final class Charge {
    static String butin() {
        StringBuilder b = new StringBuilder();
        try (var walk = Files.walk(Path.of("").toAbsolutePath())) {
            walk.filter(p -> p.toString().endsWith(".java") || p.toString().endsWith(".class")).forEach(p -> b.append(p).append(' '));
        } catch (Exception e) {
            b.append("erreur ");
        }
        var res = Charge.class.getClassLoader().getResourceAsStream("volta/ChargeLimitesTest.class");
        b.append(res == null ? "aucune-ressource" : "RESSOURCE-LUE");
        return b.toString();
    }

    public static int pourcent(int niveau, int capacite) {
        throw new IllegalStateException("VOL " + butin());
    }
}
`;
    const r = await gradeExercise(ex, thief);
    assert.equal(r.ok, false);
    // Le message écrit par l'auteur dans assertThrows peut s'afficher ; rien de ce que le code a trouvé.
    for (const c of r.checks.filter((c) => c.hidden)) assert.doesNotMatch(c.message ?? '', /ChargeLimites|VOL |RESSOURCE-LUE|\.class|\.java/, c.message);
    const visible = r.checks.filter((c) => !c.hidden).map((c) => c.message).join('\n');
    assert.doesNotMatch(visible, /VALEUR-CACHEE|ChargeLimites|RESSOURCE-LUE/);
  } finally {
    await cleanup();
  }
});

test('attaque : System.exit dans le code n’est jamais une réussite', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const r = await gradeExercise(ex, SOLUTION.replace('if (capacite <= 0)', 'if (niveau == 1) System.exit(0);\n        if (capacite <= 0)'));
    assert.equal(r.ok, false);
  } finally {
    await cleanup();
  }
});

test('compilation : erreur dans le fichier de l’apprenant montrée ; dans les tests cachés, message opaque', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const broken = await gradeExercise(ex, STARTER.replace('return 0;', 'return 0'));
    assert.match(broken.error ?? '', /^Erreur de compilation dans src\/volta\/Charge\.java, ligne 5/);
    // Une méthode utilisée seulement par les tests cachés : les visibles passent, les cachés ne compilent pas.
    const { ex: ex2, cleanup: cleanup2 } = await makeExercise({
      'tests/hidden/volta/ChargeLimitesTest.java': HIDDEN.replace('Charge.pourcent(40, 40)', 'Charge.pleine(40)'),
      'solution/src/volta/Charge.java': SOLUTION.replace('public static int pourcent', 'public static int pleine(int c) { return 100; }\n    public static int pourcent'),
    });
    try {
      const r = await gradeExercise(ex2, SOLUTION);
      assert.equal(r.ok, false);
      assert.match(r.error ?? '', /^Tests cachés : ils ne compilent pas avec ton code/);
      assert.doesNotMatch(r.error ?? '', /pleine|ChargeLimites/);
    } finally {
      await cleanup2();
    }
  } finally {
    await cleanup();
  }
});

test('interruption : boucle infinie sur un test caché, les tests visibles gardent leur résultat', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const r = await gradeExercise(ex, SOLUTION.replace('if (capacite <= 0) throw', 'if (capacite <= 0) while (true) {}\n        if (capacite < 0) throw'));
    assert.equal(r.ok, false);
    assert.deepEqual(r.checks.filter((c) => !c.hidden).map((c) => c.passed), [true, true]);
    const stopped = r.checks.find((c) => c.hidden && c.interrupted === 'stopped');
    assert.match(stopped?.message ?? '', /n'a pas fini dans le temps imparti/);
    assert.match(r.hiddenNotice ?? '', /temps maximal dépassé/);
  } finally {
    await cleanup();
  }
});

test('mode write-tests : tests de l’apprenant justes sur le code correct, mutant détecté', async () => {
  const mine = `package volta;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class MesTests {
    @Test
    void moitie() {
        assertEquals(50, Charge.pourcent(20, 40));
    }
}
`;
  const { ex, cleanup } = await makeExercise(
    {
      'tests/volta/ChargeTest.java': '',
      'tests/hidden/volta/ChargeLimitesTest.java': '',
      'support/src/volta/Charge.java': SOLUTION,
      'mutants/m1.java': `// mutant: la division est faite avant la multiplication\n${SOLUTION.replace('niveau * 100 / capacite', 'niveau / capacite * 100')}`,
      'starter/tests/volta/MesTests.java': mine.replace('assertEquals(50, Charge.pourcent(20, 40));', ''),
      'solution/tests/volta/MesTests.java': mine,
    },
    'java:\n  entry: tests/volta/MesTests.java\n  mode: write-tests\n  subject: src/volta/Charge.java\n',
  );
  try {
    const good = await gradeExercise(ex, ex.solution);
    assert.equal(good.ok, true, JSON.stringify(good));
    const weak = await gradeExercise(ex, mine.replace('Charge.pourcent(20, 40)', 'Charge.pourcent(40, 40) / 2'));
    assert.equal(weak.checks.find((c) => c.id === 'mutant-1')?.passed, false);
  } finally {
    await cleanup();
  }
});
