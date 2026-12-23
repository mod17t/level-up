<script lang="ts">
  import MasteryMark from '#lib/components/MasteryMark.svelte';
  import { PHASE } from '#lib/phases.ts';
  let { data } = $props();
  const STATE: Record<string, string> = { not_started: 'À faire', in_progress: 'En cours', parked: 'De côté', succeeded: 'Réussi' };
  const notionHref = (id: string) => `/referentiel/${id.replace('.', '/')}`;
</script>

<svelte:head><title>Saison {data.season.number} · {data.season.title} · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane"><a href="/parcours">Parcours</a> › Saison {data.season.number}</nav>
<div class="row between">
  <h1>{data.season.title}</h1>
  <div class="row"><span class="tag">{data.season.app}</span><span class="tag">Palier {data.season.level} · {data.season.levelName}</span></div>
</div>
<p class="ticket">Ticket fil rouge : « {data.season.ticket} »</p>
<div class="prose lead">{@html data.season.summaryHtml}</div>
<progress value={data.progress.done} max={Math.max(1, data.progress.total)} aria-label="Exercices réussis"></progress>
<p class="small muted">{data.progress.done}/{data.progress.total} exercices réussis</p>

<div class="intro">
  <section class="panel" aria-labelledby="objectifs-saison">
    <h2 id="objectifs-saison">Ce que tu sauras faire</h2>
    <ul class="obj">
      {#each data.season.objectivesHtml as o, i (i)}<li>{@html o}</li>{/each}
    </ul>
  </section>
  <section class="panel plane" aria-labelledby="prerequis">
    <h2 id="prerequis">Avant de commencer</h2>
    <p class="small">{@html data.season.prerequisitesHtml}</p>
    <p class="small muted">Chaque étape suit le même cycle : un cours court, puis des challenges du plus guidé au plus libre.</p>
  </section>
</div>

{#if data.nextAction}
  <div class="panel next" role="region" aria-label="Prochaine action conseillée">
    <div>
      <span class="small muted">Prochaine action conseillée · {data.nextAction.detail}</span>
      <h2>{data.nextAction.title}</h2>
    </div>
    <a class="btn go" href={data.nextAction.href}>{data.nextAction.cta}</a>
  </div>
{/if}

{#each data.steps as st (st.slug)}
  {@const done = st.exercises.filter((e) => e.state === 'succeeded').length}
  <details class="panel step" id="etape-{st.number}" open={st.slug === data.currentStep}>
    <summary>
      <span class="sn" class:complete={done === st.exercises.length} aria-hidden="true">{done === st.exercises.length ? '✓' : st.number}</span>
      <span class="stitle"
        ><b>Étape {st.number} · {st.title}</b><small
          >{done}/{st.exercises.length} challenge{st.exercises.length > 1 ? 's' : ''} réussi{st.exercises.length > 1 ? 's' : ''} · cours {st.read
            ? 'lu'
            : 'à lire'}</small
        ></span
      >
      {#if st.slug === data.currentStep}<span class="tag now">En cours</span>{:else if done === st.exercises.length}<span class="tag done">Terminée</span>{/if}
    </summary>
    <div class="body">
      <div class="prose small">{@html st.summaryHtml}</div>
      {#if st.ticket}
        <div class="tk">
          <span class="mono id">{st.ticket.id}</span>
          <div class="prose">{@html st.ticket.textHtml}</div>
        </div>
      {/if}
      <a class="lesson-link" href="/parcours/{data.season.slug}/{st.slug}">
        <span class="lt">{st.read ? '✓' : ''}</span>
        <span><b>Le cours de l'étape</b> <span class="small muted">· ≈ {st.lessonMinutes} min · {st.read ? 'lu' : 'à lire avant les challenges'}</span></span>
      </a>
      {#if st.notions.length > 0}
        <p class="small notions">
          <b>Notions :</b>
          {#each st.notions as n, i (n.id)}{#if i > 0}{', '}{/if}<MasteryMark state={n.state} label={n.label} />
            <a href={notionHref(n.id)}>{n.title}</a>{#if n.minutes}<span class="muted">{` (${n.minutes} min)`}</span>{/if}{/each}
        </p>
      {/if}
      <ol class="ex">
        {#each st.exercises as e (e.slug)}
          <li>
            <a href="/exercices/{e.slug}">
              <span class="st st-{e.state}" aria-hidden="true">{e.state === 'succeeded' ? '✓' : e.state === 'not_started' ? '' : '•'}</span>
              <span class="t"><span class="phase">{PHASE[e.scaffold]?.label}</span> {e.title}</span>
              <span class="meta small muted">{e.typeLabel}{e.estimatedMinutes ? ` · ≈ ${e.estimatedMinutes} min` : ''}</span>
              <span class="small state">{STATE[e.state]}</span>
            </a>
          </li>
        {/each}
      </ol>
    </div>
  </details>
{/each}

{#if data.hasClaudeMoment}
  <section class="panel claude">
    <h2>Moment Claude</h2>
    {#if data.claudeMomentHtml}
      <div class="prose">{@html data.claudeMomentHtml}</div>
    {:else}
      <p class="muted">
        S'ouvre quand toutes les notions de la saison sont acquises sans IA ({data.notionsProgress.acquired}/{data.notionsProgress.total} pour l'instant). C'est à
        ce moment seulement que l'IA t'apprend quelque chose : tu sais déjà juger ce qu'elle produit.
      </p>
    {/if}
  </section>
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
  .ticket {
    font-style: italic;
    margin: 0 0 8px;
  }
  .lead :global(p) {
    margin: 0 0 8px;
  }
  progress {
    max-width: 420px;
    display: block;
    margin-top: 8px;
  }
  .step {
    margin-top: 10px;
    scroll-margin-top: 70px;
  }
  .step {
    padding: 0;
  }
  .step summary {
    list-style: none;
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    padding: 14px 18px;
    cursor: pointer;
    border-radius: 10px;
  }
  .step summary::-webkit-details-marker {
    display: none;
  }
  .step summary:hover {
    background: var(--plane);
  }
  .step[open] summary {
    border-bottom: 1px solid var(--line);
    border-radius: 10px 10px 0 0;
  }
  .sn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid var(--line);
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .sn.complete {
    background: var(--ok);
    border-color: var(--ok);
    color: var(--bg);
  }
  .stitle b {
    display: block;
    font-size: 17px;
  }
  .stitle small {
    color: var(--soft);
    font-size: 13px;
  }
  .now {
    border-color: var(--ink);
  }
  .body {
    padding: 6px 18px 18px;
  }
  .tk {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    background: var(--plane);
    border-radius: 8px;
    padding: 10px 14px;
    margin: 10px 0;
  }
  .tk .id {
    font-weight: 700;
  }
  .tk :global(p) {
    margin: 0;
  }
  .intro {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
    gap: 14px;
    margin-top: 18px;
  }
  .intro h2 {
    font-size: 18px;
  }
  .obj {
    margin: 0;
    padding-left: 20px;
    display: grid;
    gap: 4px;
  }
  .next {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    margin-top: 18px;
    border-left: 6px solid var(--yel);
  }
  .next h2 {
    margin: 2px 0 0;
  }
  .lesson-link {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    padding: 10px;
    margin-top: 10px;
    border-radius: 8px;
    text-decoration: none;
    background: var(--plane);
  }
  .lesson-link:hover {
    background: var(--plane2);
  }
  .lt {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid var(--ink);
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
  }
  .phase {
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--soft);
    margin-right: 6px;
  }
  .notions a {
    color: inherit;
  }
  .ex {
    list-style: none;
    padding: 0;
    margin: 10px 0 0;
    display: grid;
    gap: 4px;
  }
  .ex a {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr) auto;
    grid-template-areas: 'st t state' '. meta meta';
    gap: 0 10px;
    align-items: center;
    padding: 10px;
    border-radius: 8px;
    text-decoration: none;
    border: 1px solid var(--line);
  }
  .ex a:hover {
    border-color: var(--ink);
  }
  .st {
    grid-area: st;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid var(--line);
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 700;
  }
  .st-succeeded {
    background: var(--ok);
    border-color: var(--ok);
    color: var(--bg);
  }
  .st-in_progress,
  .st-parked {
    border-color: var(--ink);
  }
  .t {
    grid-area: t;
    font-weight: 600;
  }
  .meta {
    grid-area: meta;
  }
  .state {
    grid-area: state;
  }
  .done {
    border-color: var(--ok);
    color: var(--ok);
  }
  .claude {
    margin-top: 20px;
    border-color: var(--ink);
  }
  .mono {
    font-family: var(--mono);
  }
</style>
