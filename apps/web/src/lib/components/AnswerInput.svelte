<script lang="ts">
  // Zone de réponse selon le type d'exercice : éditeur de code, quiz, prédiction de sortie ou Parsons.
  import Editor from './Editor.svelte';
  import Quiz from './Quiz.svelte';
  import Predict from './Predict.svelte';
  import Parsons from './Parsons.svelte';
  import type { PublicExercise } from '#lib/server/modules/catalog/index.ts';

  let { exercise, value = $bindable() }: { exercise: PublicExercise; value: string } = $props();
</script>

{#if exercise.type === 'quiz' && exercise.quiz}<Quiz questions={exercise.quiz.questions} bind:value />
{:else if exercise.type === 'predict' && exercise.predict}<Predict code={exercise.predict.code} bind:value />
{:else if exercise.type === 'parsons' && exercise.parsons}<Parsons lines={exercise.parsons.lines} language={exercise.parsons.language} bind:value />
{:else}<Editor name="code" bind:value language={exercise.language ?? 'php'} label="Ton code" />{/if}
