<script lang="ts">
  // Un sujet de l'épreuve : énoncé, réponse, vérification. Remonté à chaque changement de sujet ({#key}).
  import { onMount } from 'svelte';
  import { enhance } from '$app/forms';
  import type { SubmitFunction } from '$app/forms';
  import type { GradeResult } from '@level-up/content';
  import Results from '#lib/components/Results.svelte';
  import AnswerInput from '#lib/components/AnswerInput.svelte';
  import CodeBlock from '#lib/components/CodeBlock.svelte';
  import { createDraftStore } from '#lib/drafts.ts';
  import type { PublicExercise } from '#lib/server/modules/catalog/index.ts';
  import type { LiveResult } from '#lib/server/modules/exams/service.ts';

  let {
    exercise,
    number,
    draft,
    live,
    error,
    over,
  }: { exercise: PublicExercise; number: number; draft: string | null; live: LiveResult | null; error: string | null; over: boolean } = $props();

  let code = $state(draft ?? exercise.starter);
  let pending = $state(false);
  let clientError = $state<string | null>(null);
  const drafts = createDraftStore(`epreuve:${exercise.slug}`);
  let ready = false;
  onMount(() => {
    const local = drafts.restore(draft);
    if (local !== null) code = local;
    ready = true;
  });
  $effect(() => {
    const current = code;
    if (ready) drafts.save(current, draft);
  });

  const asResult = (r: LiveResult): GradeResult => ({
    ok: false,
    checks: r.checks,
    durationMs: r.durationMs,
    ...(r.error ? { error: r.error } : {}),
    ...(r.notice ? { notice: r.notice } : {}),
    ...(r.preview ? { preview: r.preview } : {}),
  });

  const submit: SubmitFunction = ({ cancel }) => {
    if (pending) return cancel();
    pending = true;
    clientError = null;
    drafts.save(code, draft, true);
    return async ({ update, result }) => {
      pending = false;
      if (result.type === 'error') clientError = 'Le serveur est injoignable : ton code est conservé ici, réessaie dans un instant.';
      await update({ reset: false });
    };
  };
</script>

<div class="work">
  <div class="ticket">
    <div class="prose">{@html exercise.statementHtml}</div>
    {#if exercise.subject}
      <h3>Le code à tester</h3>
      <CodeBlock language={exercise.language ?? 'php'} source={exercise.subject.source} label={exercise.subject.path} />
    {/if}
    <h3>Ce qui sera vérifié</h3>
    <ul class="small">
      {#each exercise.visibleChecks as c (c)}<li>{c}</li>{/each}
      {#if exercise.hiddenCheckCount > 0}<li class="muted">
          {exercise.hiddenCheckCount} vérification{exercise.hiddenCheckCount > 1 ? 's' : ''} cachée{exercise.hiddenCheckCount > 1 ? 's' : ''}, notée{exercise.hiddenCheckCount >
          1
            ? 's'
            : ''} à la fin
        </li>{/if}
    </ul>
  </div>

  <div>
    <form method="POST" action="?sujet={number}&/submit" use:enhance={submit} aria-busy={pending}>
      <input type="hidden" name="slug" value={exercise.slug} />
      <div class="editor">
        <div class="edhead"><span class="mono">{exercise.engineLabel}</span><span class="muted">Sans IA</span></div>
        <AnswerInput {exercise} bind:value={code} />
        <div class="edfoot">
          <span class="small muted">Seule ta dernière vérification compte.</span>
          <button class="btn go" type="submit" disabled={pending || over}>{pending ? 'Vérification…' : 'Vérifier et enregistrer'}</button>
        </div>
      </div>
    </form>
    {#if clientError}<p class="error" role="alert">{clientError}</p>{:else if error}<p class="error" role="alert">{error}</p>{/if}
    {#if live}
      <Results result={asResult(live)} />
      {#if live.hiddenCount > 0}<p class="small muted">
          + {live.hiddenCount} vérification{live.hiddenCount > 1 ? 's' : ''} cachée{live.hiddenCount > 1 ? 's' : ''} : résultat à la fin de l'épreuve.
        </p>{/if}
    {/if}
  </div>
</div>

<style>
  .work {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 20px;
    align-items: start;
  }
  .ticket {
    background: var(--plane);
    border-radius: 10px;
    padding: 18px;
  }
  .ticket :global(h2) {
    margin-top: 0;
  }
  .editor {
    border: 1px solid var(--line);
    border-radius: 10px;
    overflow: hidden;
  }
  .edhead {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    background: var(--plane);
    font-size: 14px;
  }
  .edfoot {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border-top: 1px solid var(--line);
  }
  .mono {
    font-family: var(--mono);
  }
  @media (max-width: 900px) {
    .work {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
