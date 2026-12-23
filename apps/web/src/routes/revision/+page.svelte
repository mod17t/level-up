<script lang="ts">
  let { data } = $props();
  const first = $derived(data.due.find((d) => !d.retry));
</script>

<svelte:head><title>Révision · Level Up</title></svelte:head>

<h1>Révision</h1>
<p class="lead">
  Chaque notion réussie revient au bon moment, sous la forme d'un exercice à refaire de mémoire. La note est déduite de ton résultat : échec, réussite ou
  réussite rapide. La notion n'est révélée qu'après ta réponse.
</p>

<section class="panel">
  <div class="row between">
    <h2>À réviser maintenant</h2>
    {#if first}<a class="btn go" href="/revision/{first.id}">Commencer</a>{/if}
  </div>
  {#if data.due.length === 0}
    <p class="muted">
      Rien à réviser pour le moment.{data.upcomingCount > 0 ? '' : ' Réussis un exercice du parcours : ses notions entreront dans ta révision.'}
    </p>
  {:else}
    <ul class="list">
      {#each data.due as d (d.id)}
        <li>
          <span
            >{d.label}{#if d.retry}
              <small class="muted">· notée, tu peux retenter</small>{:else if d.started}
              <small class="muted">· commencée</small>{/if}</span
          >
          <a href="/revision/{d.id}">{d.started ? 'Reprendre' : 'Ouvrir'}</a>
        </li>
      {/each}
    </ul>
  {/if}
</section>

{#if data.parked.length > 0}
  <section class="panel">
    <h2>Mis de côté</h2>
    <p class="small muted">Des challenges que tu as laissés en attente. Rien n'a été révélé : reprends-les quand tu veux.</p>
    <ul class="list">
      {#each data.parked as p (p.slug)}<li><span>{p.title}</span><a href="/exercices/{p.slug}">Reprendre</a></li>{/each}
    </ul>
  </section>
{/if}

{#if data.upcoming.length > 0}
  <section class="panel">
    <h2>Prochaines révisions</h2>
    <ul class="list">
      {#each data.upcoming as u, i (i)}<li><span>{u.title}</span><span class="muted">{u.when}</span></li>{/each}
    </ul>
    {#if data.upcomingCount > data.upcoming.length}<p class="small muted">Et {data.upcomingCount - data.upcoming.length} autres.</p>{/if}
  </section>
{/if}

<style>
  .list {
    list-style: none;
    padding: 0;
    margin: 8px 0 0;
  }
  .list li {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0;
    border-top: 1px solid var(--line);
  }
  .list li:first-child {
    border-top: 0;
  }
  .panel h2 {
    margin: 0;
  }
  .panel .row {
    margin-bottom: 8px;
  }
</style>
