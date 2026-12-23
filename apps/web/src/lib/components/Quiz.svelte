<script lang="ts">
  // Quiz : de vrais boutons radio ou cases à cocher, envoyés tels quels (fonctionne sans JavaScript).
  import CodeBlock from './CodeBlock.svelte';

  type Question = { id: string; promptHtml: string; code?: { language: string; source: string }; multiple: boolean; choices: { id: string; text: string }[] };
  let { questions, value = $bindable('') }: { questions: Question[]; value?: string } = $props();

  function initial(): Record<string, string[]> {
    try {
      const parsed = JSON.parse(value) as { answers?: Record<string, string[]> };
      return parsed.answers ?? {};
    } catch {
      return {};
    }
  }
  let answers = $state<Record<string, string[]>>(initial());
  $effect(() => {
    value = JSON.stringify({ answers });
  });

  /** Un choix qui ressemble à du code (variable, appel, commande, SQL) garde la police à chasse fixe ; le reste se lit en texte. */
  const looksLikeCode = (t: string) => /[$;{}[\]]|->|=>|::|\w\(|^(git|docker|composer|php|vendor\/|SELECT|INSERT|UPDATE|DELETE)\b/.test(t);

  function toggle(q: Question, id: string, checked: boolean) {
    const current = answers[q.id] ?? [];
    answers[q.id] = q.multiple ? (checked ? [...current, id] : current.filter((c) => c !== id)) : [id];
  }
</script>

<div class="quiz">
  {#each questions as q, i (q.id)}
    <fieldset>
      <legend
        ><span class="n">Question {i + 1}</span>{#if q.multiple}<span class="multi">plusieurs réponses</span>{/if}</legend
      >
      <div class="prose">{@html q.promptHtml}</div>
      {#if q.code}<CodeBlock language={q.code.language} source={q.code.source} />{/if}
      {#each q.choices as c (c.id)}
        <label class="choice">
          <input
            type={q.multiple ? 'checkbox' : 'radio'}
            name="answer:{q.id}"
            value={c.id}
            checked={(answers[q.id] ?? []).includes(c.id)}
            onchange={(e) => toggle(q, c.id, (e.currentTarget as HTMLInputElement).checked)}
          />
          <span class:code={looksLikeCode(c.text)}>{c.text}</span>
        </label>
      {/each}
    </fieldset>
  {/each}
</div>

<style>
  .quiz {
    display: grid;
    gap: 12px;
    padding: 14px;
  }
  fieldset {
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 12px 14px;
    margin: 0;
    min-width: 0;
  }
  legend {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 0 6px;
  }
  .n {
    font-weight: 600;
  }
  .multi {
    font-size: 12px;
    color: var(--soft);
    border: 1px solid var(--line);
    border-radius: 99px;
    padding: 1px 8px;
  }
  .prose :global(p) {
    margin: 4px 0 8px;
  }
  .choice {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    gap: 8px;
    align-items: start;
    font-weight: 400;
    padding: 8px 10px;
    border-radius: 6px;
    margin: 0;
    cursor: pointer;
  }
  .choice:hover {
    background: var(--plane);
  }
  .choice input {
    margin-top: 4px;
    width: 18px;
    height: 18px;
    accent-color: var(--ink);
  }
  .choice span {
    overflow-wrap: anywhere;
  }
  .choice span.code {
    font-family: var(--mono);
    font-size: 14px;
  }
  .choice:has(input:checked) {
    background: var(--plane);
    box-shadow: inset 3px 0 0 var(--ink);
  }
</style>
