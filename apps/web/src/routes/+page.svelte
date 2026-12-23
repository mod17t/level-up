<script lang="ts">
  let { data } = $props();
</script>

<svelte:head><title>Aujourd'hui · Level Up</title></svelte:head>

<h1>Aujourd'hui</h1>
<p class="lead">Nous sommes {data.today}. D'abord la révision, puis le parcours : un peu chaque jour vaut mieux que beaucoup d'un coup.</p>
{#if data.parkedTitle}<p class="notice" role="status">
    « {data.parkedTitle} » est mis de côté. Ton brouillon est enregistré : tu le retrouveras dans Révision, rubrique « Mis de côté ».
  </p>{/if}

<ol class="plan">
  <li class="panel">
    <div>
      <h2>Révision</h2>
      {#if data.reviewDue > 0}
        <p>{data.reviewDue} notion{data.reviewDue > 1 ? 's' : ''} à réviser, de mémoire.</p>
      {:else}
        <p class="muted">Rien à réviser aujourd'hui.</p>
      {/if}
    </div>
    {#if data.firstReview}<a class="btn go" href="/revision/{data.firstReview}">Réviser</a>{:else}<a class="btn" href="/revision">Voir la file</a>{/if}
  </li>

  <li class="panel">
    <div>
      <h2>Parcours</h2>
      {#if data.next}
        <p><b>{data.next.title}</b></p>
        <p class="small muted">{data.next.detail}</p>
      {:else}
        <p class="muted">Tu as terminé tout le parcours disponible. Bravo : les prochaines saisons arrivent.</p>
      {/if}
      <progress max={data.track.total} value={data.track.done} aria-label="Avancement du parcours"></progress>
      <p class="small muted">{data.track.done} exercice{data.track.done > 1 ? 's' : ''} réussi{data.track.done > 1 ? 's' : ''} sur {data.track.total}</p>
    </div>
    {#if data.next}<a class="btn" class:go={data.reviewDue === 0} href={data.next.href}>{data.next.cta}</a>{/if}
  </li>

  {#if data.resume.length > 0}
    <li class="panel">
      <div>
        <h2>En cours</h2>
        <ul class="list">
          {#each data.resume as r (r.slug)}
            <li>
              <a href="/exercices/{r.slug}">{r.title}</a>
              <span class="small muted">· {r.type}{r.attempts ? ` · ${r.attempts} tentative${r.attempts > 1 ? 's' : ''}` : ''}</span>
            </li>
          {/each}
        </ul>
      </div>
    </li>
  {/if}
</ol>

<section class="panel plane week">
  <h2>Ta semaine</h2>
  <p>
    {data.week.succeeded} challenge{data.week.succeeded > 1 ? 's' : ''} réussi{data.week.succeeded > 1 ? 's' : ''} · {data.week.reviews} révision{data.week
      .reviews > 1
      ? 's'
      : ''}{data.parkedCount ? ` · ${data.parkedCount} mis de côté` : ''}
  </p>
  <p class="small muted">Ta progression réelle, notion par notion, est dans <a href="/competences">Compétences</a>.</p>
</section>

<style>
  .notice {
    background: var(--plane);
    border-radius: 8px;
    padding: 10px 14px;
  }
  .plan {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 12px;
  }
  .plan > li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px 20px;
    align-items: center;
    margin: 0;
  }
  .plan h2 {
    margin: 0 0 4px;
    font-size: 18px;
  }
  .plan p {
    margin: 0 0 4px;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .list li {
    padding: 4px 0;
  }
  progress {
    width: 100%;
    max-width: 320px;
    margin-top: 8px;
  }
  .week {
    margin-top: 16px;
  }
  .week h2 {
    margin: 0 0 4px;
    font-size: 18px;
  }
  .week p {
    margin: 0 0 4px;
  }
  @media (max-width: 600px) {
    .plan > li {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
