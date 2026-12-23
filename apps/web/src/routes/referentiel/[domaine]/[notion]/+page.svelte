<script lang="ts">
  import MasteryMark from '#lib/components/MasteryMark.svelte';
  let { data } = $props();
  const STATE: Record<string, string> = { not_started: 'À faire', in_progress: 'En cours', parked: 'De côté', succeeded: 'Réussi' };
  const href = (id: string) => `/referentiel/${id.replace('.', '/')}`;
</script>

<svelte:head><title>{data.notion.title} · Référentiel · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane"><a href="/referentiel">Référentiel</a> › {data.domain?.label ?? data.notion.domain}</nav>
<h1>{data.notion.title}</h1>
<div class="row meta">
  <span class="tag">Niveau {data.notion.level}</span>
  <span class="tag">{data.notion.minutes} min de lecture</span>
  <span class="tag">{data.notion.kind === 'procedural' ? 'Savoir-faire' : 'Concept'}</span>
  {#if data.mastery}<span class="tag"><MasteryMark state={data.mastery.state} label={data.mastery.label} /> {data.mastery.label}</span>{/if}
</div>
<p class="lead">{data.notion.summary}</p>

<article class="prose body">{@html data.notion.bodyHtml}</article>

{#if data.seeAlso.length > 0}
  <p class="small">
    <b>Voir aussi :</b>
    {#each data.seeAlso as s, i (s.id)}{#if i > 0},
      {/if}<a href={href(s.id)}>{s.title}</a>{/each}
  </p>
{/if}

<section class="panel">
  <h2>S'exercer</h2>
  {#if data.exercises.length === 0}
    <p class="muted small">Aucun exercice ne travaille encore cette notion.</p>
  {:else}
    <ul>
      {#each data.exercises as e (e.slug)}
        <li><a href="/exercices/{e.slug}">{e.title}</a> <span class="small muted">· {e.typeLabel} · {STATE[e.state]}</span></li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .crumb {
    font-size: 14px;
    color: var(--soft);
    margin-bottom: 8px;
  }
  .crumb a,
  .small a,
  li a {
    color: inherit;
  }
  .meta {
    margin: 6px 0 12px;
  }
  .body {
    margin-bottom: 20px;
  }
  .body :global(table) {
    margin: 10px 0;
  }
  .body :global(td),
  .body :global(th) {
    white-space: normal;
  }
  ul {
    padding-left: 20px;
    margin: 0;
  }
</style>
