<script lang="ts">
  let { data } = $props();
</script>

<svelte:head><title>Parcours · Level Up</title></svelte:head>

<h1>Parcours</h1>
<p class="lead">
  De débutant à crack, en 5 paliers : chaque saison suit un ticket fil rouge dans un contexte fictif, chaque étape introduit ses notions une à une, du plus
  guidé au plus libre, et la révision espacée t'aide à tout retenir. L'ordre des saisons est conseillé ; dans une étape, le cours passe avant les challenges.
</p>

{#if data.next}
  <div class="panel plane next">
    <div>
      <span class="small muted">Pour continuer · {data.next.detail}</span>
      <h2>{data.next.title}</h2>
    </div>
    <a class="btn go" href={data.next.href}>{data.next.cta}</a>
  </div>
{:else}
  <div class="panel plane">
    <b>Toutes les saisons disponibles sont réussies.</b> Les suivantes arrivent une par une : en attendant, la révision et le Gym gardent tes acquis au chaud.
  </div>
{/if}

<details class="panel cycle" open={!data.started}>
  <summary><h2 id="progresser">Comment progresser</h2></summary>
  <ol>
    <li><b>Le cours</b><span>quelques minutes pour comprendre la notion, et des questions pour te vérifier.</span></li>
    <li><b>L'exemple commenté</b><span>tu lis une solution et tu expliques pourquoi elle marche.</span></li>
    <li><b>La pratique guidée</b><span>une partie du code est là, tu complètes l'essentiel.</span></li>
    <li><b>La pratique libre</b><span>tu écris tout, avec l'encadré « À savoir » pour te rappeler l'essentiel.</span></li>
    <li><b>Le ticket</b><span>un besoin réaliste, sans guide, comme au travail.</span></li>
  </ol>
  <p class="small muted">
    Ensuite : les notions reviennent en <a href="/revision">révision</a> au bon moment, le moment Claude s'ouvre quand la saison est acquise sans IA, et l'<a
      href="/epreuves">épreuve de passage</a
    > valide le niveau.
  </p>
</details>

<p class="small muted overview">
  {data.total} saisons en 5 paliers, de débutant à crack · {data.available} disponibles, les suivantes arrivent une par une.
  <a href="#palier-5">Voir le palier Crack</a>
</p>

{#each data.tiers as t (t.level)}
  <section class="tier" id="palier-{t.level}" aria-labelledby="palier-{t.level}-titre">
    <header>
      <span class="tlevel">Palier {t.level}</span>
      <h2 id="palier-{t.level}-titre">{t.name}</h2>
      <p class="muted">{t.promise}</p>
    </header>
    <ol class="seasons">
      {#each t.seasons as s (s.number)}
        <li>
          {#if s.kind === 'built'}
            <a class="season panel" href="/parcours/{s.slug}">
              <div class="top">
                <span class="num">Saison {s.number}</span>
                <span class="tag">{s.app}</span>
                <span class="tag">{s.language}</span>
                {#if s.progress.complete}<span class="tag done">Terminée</span>{:else if s.progress.started}<span class="tag">En cours</span>{/if}
              </div>
              <h3>{s.title}</h3>
              <p class="ticket">« {s.ticket} »</p>
              <div class="prose small muted">{@html s.summaryHtml}</div>
              <progress value={s.progress.done} max={Math.max(1, s.progress.total)} aria-label="Exercices réussis"></progress>
              <span class="small muted">{s.steps} étape{s.steps > 1 ? 's' : ''} · {s.progress.done}/{s.progress.total} exercices réussis</span>
            </a>
          {:else}
            <div class="season panel planned">
              <div class="top">
                <span class="num">Saison {s.number}</span>
                <span class="tag">{s.app}</span>
                <span class="tag">{s.language}</span>
                <span class="tag soon">À venir</span>
              </div>
              <h3>{s.title}</h3>
              <p class="small muted">{s.summary}</p>
              <details>
                <summary class="small">Les {s.steps.length} étapes</summary>
                <ol class="small">
                  {#each s.steps as step}<li>{step}</li>{/each}
                </ol>
              </details>
            </div>
          {/if}
        </li>
      {/each}
    </ol>
  </section>
{/each}

<style>
  .cycle {
    margin-bottom: 20px;
  }
  .cycle summary {
    cursor: pointer;
    list-style-position: inside;
  }
  .cycle summary h2 {
    display: inline;
  }
  .cycle[open] summary {
    margin-bottom: 10px;
  }
  .cycle ol {
    margin: 0 0 10px;
    padding-left: 22px;
    display: grid;
    gap: 6px;
  }
  .cycle li span {
    color: var(--soft);
    margin-left: 6px;
  }
  .cycle li span::before {
    content: '— ';
  }
  .cycle p {
    margin: 0;
  }
  .next {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    margin-bottom: 20px;
  }
  .next h2 {
    margin: 2px 0 0;
  }
  .overview {
    margin: 0 0 8px;
  }
  .tier {
    margin-top: 28px;
  }
  .tier header {
    margin-bottom: 12px;
  }
  .tier header h2 {
    margin: 2px 0 4px;
  }
  .tier header p {
    margin: 0;
    max-width: 78ch;
  }
  .tlevel {
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--soft);
  }
  .planned {
    background: transparent;
    border-style: dashed;
  }
  .planned h3 {
    color: var(--soft);
  }
  .planned details ol {
    margin: 6px 0 0;
    padding-left: 20px;
  }
  .planned summary {
    cursor: pointer;
  }
  .soon {
    border-style: dashed;
  }
  .seasons {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: 14px;
  }
  .season {
    display: flex;
    flex-direction: column;
    gap: 6px;
    text-decoration: none;
    height: 100%;
  }
  .season:hover {
    border-color: var(--ink);
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }
  .num {
    font-weight: 700;
    margin-right: 4px;
  }
  .season h3 {
    margin: 4px 0 0;
    font-size: 20px;
  }
  .ticket {
    margin: 0;
    font-style: italic;
  }
  .prose :global(p) {
    margin: 0;
  }
  .done {
    border-color: var(--ok);
    color: var(--ok);
  }
</style>
