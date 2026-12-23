<script lang="ts">
  import { enhance } from '$app/forms';
  import type { SubmitFunction } from '$app/forms';
  import Results from '#lib/components/Results.svelte';
  import AnswerInput from '#lib/components/AnswerInput.svelte';

  let { data, form } = $props();
  const exercise = $derived(form && 'exercise' in form && form.exercise ? form.exercise : data.review?.exercise);
  const outcome = $derived(form && 'outcome' in form ? form.outcome : null);
  // svelte-ignore state_referenced_locally
  let code = $state(data.review?.exercise.starter ?? '');
  let pending = $state(false);

  const submit: SubmitFunction = ({ cancel }) => {
    if (pending) return cancel();
    pending = true;
    // Pas de rechargement des données : une révision réussie est close, la page garde le résultat affiché.
    return async ({ update }) => {
      await update({ reset: false, invalidateAll: false });
      pending = false;
    };
  };
</script>

<svelte:head><title>Révision · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane"><a href="/revision">Révision</a></nav>

{#if !exercise}
  <h1>Révision terminée</h1>
  <p>Cette révision n'est pas due ou a déjà été faite. <a href="/revision">Retour à la révision</a></p>
{:else}
  <div class="row between head">
    <h1>{exercise.title}</h1>
    <div class="row">
      <span class="tag noai">Sans IA</span>
      <span class="tag">{exercise.context}</span>
      {#if exercise.estimatedMinutes}<span class="tag">≈ {exercise.estimatedMinutes} min</span>{/if}
    </div>
  </div>

  {#if outcome}
    <div class="reveal" class:ok={outcome.passed} role="status">
      <p>
        <b>{outcome.passed ? 'Réussi.' : 'Pas encore.'}</b>
        {#if outcome.grade}Note de cette révision : <b>{outcome.grade}</b>. Prochaine révision {outcome.next}.{:else}Cette nouvelle tentative ne change pas la
          planification.{/if}
      </p>
      <p>La notion révisée : <a href={outcome.notion.href}>{outcome.notion.title}</a></p>
      {#if outcome.passed}<a class="btn go" href="/revision">Révision suivante</a>{/if}
    </div>
  {:else if data.review?.retry}
    <p class="notice" role="status">Cette révision est déjà notée. Tu peux retenter pour retrouver la réponse : ça ne change plus la planification.</p>
  {/if}

  <div class="work">
    <div class="ticket">
      <div class="prose">{@html exercise.statementHtml}</div>
      <h3>Ce qui sera vérifié</h3>
      <ul class="small">
        {#each exercise.visibleChecks as c (c)}<li>{c}</li>{/each}
        {#if exercise.hiddenCheckCount > 0}<li class="muted">
            {exercise.hiddenCheckCount} vérification{exercise.hiddenCheckCount > 1 ? 's' : ''} cachée{exercise.hiddenCheckCount > 1 ? 's' : ''}
          </li>{/if}
      </ul>
      <p class="small muted">De mémoire, sans aide : c'est ce qui fait tenir la notion dans le temps.</p>
    </div>
    <div>
      {#if !outcome?.passed}
        <form method="POST" use:enhance={submit} aria-busy={pending}>
          <input type="hidden" name="exercise" value={exercise.slug} />
          <div class="editor">
            <AnswerInput {exercise} bind:value={code} />
            <div class="edfoot">
              <span></span>
              <button class="btn go" type="submit" disabled={pending}>{pending ? 'Correction en cours…' : 'Soumettre'}</button>
            </div>
          </div>
        </form>
      {/if}
      {#if form && 'error' in form && form.error}<p class="error" role="alert">{form.error}</p>{/if}
      {#if outcome}<Results result={outcome.result} />{/if}
    </div>
  </div>
{/if}

<style>
  .crumb {
    font-size: 14px;
    color: var(--soft);
    margin-bottom: 8px;
  }
  .crumb a {
    color: inherit;
  }
  .head {
    margin-bottom: 16px;
  }
  .head h1 {
    margin: 0;
  }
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
  .edfoot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border-top: 1px solid var(--line);
  }
  .reveal {
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 14px 18px;
    margin-bottom: 16px;
  }
  .reveal.ok {
    background: var(--okbg);
    border-color: transparent;
  }
  .reveal p {
    margin: 0 0 8px;
  }
  .notice {
    background: var(--plane);
    border-radius: 8px;
    padding: 10px 14px;
  }
  @media (max-width: 900px) {
    .work {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
