// Version publique des quiz, prédictions et Parsons : rien qui donne la réponse (règle : pas de réponse pendant un
// challenge), y compris par l'ordre de présentation.
import { describe, expect, it } from 'vitest';
import type { Exercise, ExerciseCommon } from '@level-up/content';
import { opaqueId } from '@level-up/content';
import { toPublic } from './index.ts';
import { findLeaks, leakMarkers } from './leak-markers.ts';

const common: Omit<ExerciseCommon, 'slug' | 'solution'> = {
  title: 'Essai',
  context: 'Test',
  scaffold: 'completion',
  aiPolicy: 'no-ai',
  concepts: ['algo.tri'],
  timeoutMs: 5000,
  hints: ['Que fait sort sur les clés du tableau ?'],
  why: 'Pourquoi asort plutôt que sort ici ?',
  whyHtml: '<p>Parce que sort renumérote les clés à partir de zéro, et on perd les identifiants.</p>',
  statementHtml: '<p>Réponds.</p>',
  starter: '',
  commentaryHtml: '<p>Le commentaire détaillé de la solution de référence.</p>',
  location: { kind: 'gym', position: 1 },
  contentVersion: 'v1',
};

const choice = (scope: string, text: string, correct: boolean) => ({ id: opaqueId(scope, text, 0), text, correct });
const line = (scope: string, text: string, distractor = false) => ({ id: opaqueId(scope, text, 0), text, distractor });

const quiz: Exercise = {
  ...common,
  slug: 'quiz-essai',
  type: 'quiz',
  solution: '1. asort',
  quiz: {
    questions: [
      {
        id: 'q1',
        promptHtml: '<p>Quelle fonction garde les clés ?</p>',
        multiple: false,
        choices: [choice('q', 'asort', true), choice('q', 'sort', false), choice('q', 'usort', false), choice('q', 'rsort', false)],
      },
    ],
  },
};
const predict: Exercise = {
  ...common,
  slug: 'prediction-essai',
  type: 'predict',
  solution: 'la sortie secrète attendue du programme',
  predict: { code: { language: 'php', source: '<?php echo 1;' }, answers: ['la sortie secrète attendue du programme'] },
};
const parsons: Exercise = {
  ...common,
  slug: 'parsons-essai',
  type: 'parsons',
  solution: 'SELECT name\nFROM drivers\nWHERE active = 1\nORDER BY name',
  parsons: {
    language: 'sql',
    lines: [line('p', 'SELECT name'), line('p', 'FROM drivers'), line('p', 'WHERE active = 1'), line('p', 'ORDER BY name'), line('p', 'GROUP BY name', true)],
  },
};

describe('version publique des nouveaux types', () => {
  for (const e of [quiz, predict, parsons]) {
    it(`${e.type} : ni bonnes réponses, ni intrus marqués, ni aides, ni explication`, () => {
      const json = JSON.stringify(toPublic(e));
      for (const key of ['"correct"', '"distractor"', '"answers"', '"whyHtml"', '"why"', '"hints"', '"solution"', '"commentaryHtml"']) {
        expect(json).not.toContain(key);
      }
      expect(json).not.toContain('Que fait sort');
      expect(toPublic(e).hintCount).toBe(1);
      expect(findLeaks(json, leakMarkers([e]))).toEqual([]);
    });
  }

  it('les choix et les lignes ne sont pas présentés dans l’ordre de l’auteur, mais par identifiant opaque', () => {
    const choices = toPublic(quiz).quiz?.questions[0]?.choices.map((c) => c.id) ?? [];
    expect(choices).toEqual([...choices].sort());
    const lines = toPublic(parsons).parsons?.lines.map((l) => l.id) ?? [];
    expect(lines).toEqual([...lines].sort());
    expect(lines).toHaveLength(5);
  });

  it('les marqueurs de fuite couvrent la réponse d’une prédiction et l’explication « Pourquoi ? »', () => {
    const sources = leakMarkers([predict, quiz]).map((m) => m.source);
    expect(sources).toContain('solution');
    expect(sources).toContain('explication « Pourquoi ? »');
  });
});
