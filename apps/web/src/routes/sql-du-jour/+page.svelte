<script lang="ts">
  import ExerciseList from '#lib/components/ExerciseList.svelte';
  let { data } = $props();
  const dateLabel = $derived(
    new Date(`${data.date}T12:00:00Z`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }),
  );
</script>

<svelte:head><title>SQL du jour · Level Up</title></svelte:head>

<h1>SQL du jour</h1>
<p class="lead">
  Une requête courte par jour, sur une vraie base MySQL, pour garder la main. Cinq minutes suffisent : c'est la régularité qui compte, pas la quantité.
</p>

{#if data.today}
  <div class="panel plane today">
    <div>
      <span class="small muted">Requête du {dateLabel} · {data.today.context}</span>
      <h2>{data.today.title}</h2>
      <span class="small muted">≈ {data.today.estimatedMinutes ?? 5} min{data.today.state === 'succeeded' ? ' · déjà réussie' : ''}</span>
    </div>
    <a class="btn go" href="/exercices/{data.today.slug}"
      >{data.today.state === 'succeeded' ? 'Revoir' : data.today.state === 'not_started' ? 'Commencer' : 'Reprendre'}</a
    >
  </div>
{/if}

<section class="panel others" aria-labelledby="toutes">
  <h2 id="toutes">Toutes les requêtes</h2>
  <p class="small muted">{data.done}/{data.total} réussies. Les autres restent ouvertes : tu peux prendre de l'avance ou rattraper un jour manqué.</p>
  <ExerciseList items={data.others} />
</section>

<style>
  .today {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    margin-bottom: 20px;
  }
  .today h2 {
    margin: 2px 0;
  }
  .others h2 {
    margin: 0;
  }
  @media (max-width: 520px) {
    .today {
      grid-template-columns: 1fr;
    }
  }
</style>
