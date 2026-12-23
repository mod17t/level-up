// Réponse envoyée par un formulaire d'exercice (challenge ou révision).
import type { Exercise } from '@level-up/content';
import { textField } from './form.ts';

export const MAX_CODE = 50_000;

/**
 * Exercices de code : le champ `code`. Quiz, prédiction et Parsons : les champs du formulaire
 * (`answer:<question>`, `output`, `line` répété), assemblés en JSON pour la correction. Sans JavaScript, le quiz et
 * la prédiction fonctionnent donc aussi.
 */
export function answerFrom(form: FormData, exercise: Exercise): string {
  const strings = (name: string) =>
    form
      .getAll(name)
      .filter((v): v is string => typeof v === 'string')
      .map((v) => v.slice(0, 64));
  switch (exercise.type) {
    case 'quiz':
      return JSON.stringify({ answers: Object.fromEntries(exercise.quiz.questions.map((q) => [q.id, strings(`answer:${q.id}`).slice(0, 8)])) });
    case 'predict':
      return JSON.stringify({ output: textField(form, 'output', 4000) });
    case 'parsons':
      return JSON.stringify({ lines: strings('line').slice(0, 40) });
    default:
      return textField(form, 'code', MAX_CODE + 1);
  }
}
