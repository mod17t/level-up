// Les messages de test et les résultats SQL viennent du code de l'apprenant (sortie de PHPUnit, valeurs renvoyées par
// sa requête) : ils doivent être affichés comme du texte, jamais interprétés comme du HTML (audit SW-13).
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import type { GradeResult } from '@level-up/content';
import Results from './Results.svelte';

const PAYLOAD = '<img src=x onerror="alert(1)">';

describe('affichage des résultats', () => {
  it('échappe messages, libellés, erreurs, colonnes et valeurs', () => {
    const result: GradeResult = {
      ok: false,
      error: `Erreur de syntaxe près de ${PAYLOAD}`,
      durationMs: 1200,
      checks: [
        {
          id: 'a',
          label: `Libellé ${PAYLOAD}`,
          hidden: false,
          passed: false,
          message: `Attendu ${PAYLOAD}`,
          table: { columns: [`col${PAYLOAD}`], missingRows: [[PAYLOAD]], extraRows: [[`</td><script>alert(2)</script>`]] },
        },
      ],
      preview: { columns: [PAYLOAD], rows: [[PAYLOAD], [null]] },
    };
    const { body } = render(Results, { props: { result } });
    expect(body).not.toContain('<img');
    expect(body).not.toContain('<script');
    expect(body).toContain('&lt;img src=x onerror="alert(1)">');
    expect(body).toContain('&lt;/td>&lt;script>alert(2)&lt;/script>');
  });

  it('montre ce que renvoie le code à côté de l’attendu, en texte brut', () => {
    const result: GradeResult = {
      ok: false,
      durationMs: 300,
      checks: [
        { id: 't', label: 'Texte', hidden: false, passed: false, comparison: { kind: 'text', expected: "Array ['A' => 1]", actual: `Array [${PAYLOAD}]` } },
        {
          id: 's',
          label: 'Table',
          hidden: false,
          passed: false,
          comparison: { kind: 'table', expected: { columns: ['n'], rows: [['1']] }, actual: { columns: [PAYLOAD], rows: [[PAYLOAD]] } },
        },
      ],
    };
    const { body } = render(Results, { props: { result } });
    expect(body).toContain('Ton code renvoie');
    expect(body).toContain('Attendu');
    expect(body).toContain('Ta requête renvoie');
    expect(body).toContain('Résultat attendu');
    expect(body).not.toContain('<img');
  });
});
