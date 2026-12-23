<script lang="ts">
  import MasteryMark from '#lib/components/MasteryMark.svelte';
  let { data } = $props();
  const main = $derived(data.domains.filter((d) => !d.leisure));
  const leisure = $derived(data.domains.filter((d) => d.leisure));
</script>

<svelte:head><title>Compétences · Level Up</title></svelte:head>

<h1>Compétences</h1>
<p class="lead">
  Ta maîtrise réelle, notion par notion. Une notion est <b>acquise</b> quand tu la réussis sans aide en palier libre, <b>ancrée</b> quand tu la réussis de nouveau
  en révision au moins 7 jours plus tard.
</p>

<section class="panel level">
  <div>
    <p class="small muted">Ton niveau</p>
    <p class="big">Niveau {data.level} · {data.levelName}</p>
  </div>
  <div>
    <h2>Vers le niveau {data.level + 1}</h2>
    <ul class="checks">
      <li class:done={data.conditions.seasons.done === data.conditions.seasons.total && data.conditions.seasons.total > 0}>
        Terminer le contenu du niveau {data.level} ({data.conditions.seasons.titles.join(', ')}) : {data.conditions.seasons.done}/{data.conditions.seasons
          .total}
      </li>
      <li class:done={data.conditions.notions.acquired === data.conditions.notions.total}>
        Toutes les notions du niveau {data.level} au moins acquises : {data.conditions.notions.acquired}/{data.conditions.notions.total}
      </li>
      <li>
        Réussir l'épreuve, sans IA et chronométrée, sur des sujets inédits ({data.nextExam ? `${data.nextExam.passPercent} %` : '80 %'} de moyenne). Rattrapable 7
        jours après une tentative.
      </li>
    </ul>
    {#if data.nextExam}
      <p class="small">
        {data.conditions.ready
          ? "Les conditions sont réunies : l'épreuve est ouverte."
          : "L'épreuve s'ouvre quand les deux premières conditions sont remplies."} <a href="/epreuves">Voir l'épreuve du niveau {data.nextExam.level}</a>
      </p>
    {:else}
      <p class="small muted">L'épreuve du niveau {data.level + 1} arrivera avec son contenu.</p>
    {/if}
  </div>
</section>

<section class="panel totals" aria-label="Résumé">
  {#each data.totals as t (t.state)}
    <span class="row"><MasteryMark state={t.state} label={t.label} /> {t.count} {t.label}{t.count > 1 && t.state !== 'unseen' ? 's' : ''}</span>
  {/each}
  <span class="muted small">sur {data.tracked} notions</span>
</section>

<div class="lists">
  <section class="panel">
    <h2>À consolider</h2>
    {#if data.consolidate.length === 0}<p class="small muted">Aucune notion seulement pratiquée.</p>{/if}
    <ul class="plain">
      {#each data.consolidate as n (n.id)}<li><MasteryMark state={n.state} label={n.label} /> <a href={n.href}>{n.title}</a></li>{/each}
    </ul>
  </section>
  <section class="panel">
    <h2>Bientôt ancrées</h2>
    {#if data.soon.length === 0}<p class="small muted">Aucune notion acquise en attente d'ancrage.</p>{/if}
    <ul class="plain">
      {#each data.soon as n (n.id)}<li>
          <MasteryMark state={n.state} label={n.label} /> <a href={n.href}>{n.title}</a> <span class="small muted">· révision {n.when}</span>
        </li>{/each}
    </ul>
  </section>
  <section class="panel">
    <h2>Mises de côté</h2>
    {#if data.parked.length === 0}<p class="small muted">Aucun challenge en attente.</p>{/if}
    <ul class="plain">
      {#each data.parked as p (p.slug)}<li><a href="/exercices/{p.slug}">{p.title}</a></li>{/each}
    </ul>
  </section>
</div>

<h2 class="section">La carte</h2>
<div class="map">
  {#each main as d (d.id)}
    <section class="panel domain">
      <h3>{d.label}</h3>
      <p class="small muted">Niveau {data.level} : {d.current}</p>
      {#if d.notions.length === 0}<p class="small muted">Notions à venir.</p>{/if}
      <ul class="plain">
        {#each d.notions as n (n.id)}
          <li><MasteryMark state={n.state} label={n.label} /> <a href={n.href}>{n.title}</a> <span class="small muted">· {n.label}</span></li>
        {/each}
      </ul>
    </section>
  {/each}
</div>

{#each leisure as d (d.id)}
  <section class="panel plane domain">
    <h3>{d.label} <span class="tag">loisir</span></h3>
    <p class="small muted">Le parcours IA n'est pas évalué : il n'entre ni dans la maîtrise ni dans la révision.</p>
  </section>
{/each}

<style>
  .level {
    display: grid;
    grid-template-columns: minmax(160px, 0.4fr) minmax(0, 1fr);
    gap: 20px;
  }
  .level h2 {
    margin-bottom: 6px;
  }
  .big {
    font-size: 24px;
    font-weight: 600;
    margin: 0;
  }
  .checks {
    margin: 0 0 8px;
    padding-left: 0;
    list-style: none;
  }
  .checks li {
    padding: 4px 0 4px 26px;
    position: relative;
  }
  .checks li::before {
    content: '○';
    position: absolute;
    left: 4px;
  }
  .checks li.done::before {
    content: '✓';
    color: var(--ok);
    font-weight: 700;
  }
  .totals {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 20px;
    align-items: center;
  }
  .totals .row {
    gap: 8px;
  }
  .lists {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    margin-top: 16px;
  }
  .lists .panel {
    margin: 0;
  }
  .plain {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .plain li {
    padding: 4px 0;
  }
  .section {
    margin-top: 28px;
  }
  .map {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
  }
  .map .panel {
    margin: 0;
  }
  .domain h3 {
    margin-bottom: 2px;
  }
  .domain + .domain {
    margin-top: 16px;
  }
  .map .domain + .domain {
    margin-top: 0;
  }
  @media (max-width: 900px) {
    .lists,
    .level {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
