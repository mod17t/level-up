<script lang="ts">
  let { data } = $props();
  const byDomain = $derived(data.domains.map((d) => ({ ...d, notions: data.notions.filter((n) => n.domain === d.id) })));
</script>

<svelte:head><title>Référentiel · Level Up</title></svelte:head>

<h1>Référentiel</h1>
<p class="lead">Toutes les fiches de notions, rangées par domaine de la matrice de compétences. Chaque fiche se lit en quelques minutes.</p>

<form method="GET" class="search" role="search">
  <label for="q" class="sr">Rechercher une notion</label>
  <input id="q" name="q" type="search" value={data.q} placeholder="Rechercher : jointure, tri, PHPUnit…" />
  <button class="btn" type="submit">Rechercher</button>
  {#if data.q}<a class="btn ghost" href="/referentiel">Effacer</a>{/if}
</form>

{#if data.q}
  <p class="small muted" role="status">{data.notions.length} fiche{data.notions.length > 1 ? 's' : ''} pour « {data.q} »</p>
{/if}

{#each byDomain as d (d.id)}
  {#if d.notions.length > 0 || !data.q}
    <section class="panel dom" aria-labelledby="dom-{d.id}">
      <div class="row between">
        <h2 id="dom-{d.id}">{d.label}</h2>
        {#if d.leisure}<span class="tag">loisir</span>{/if}
      </div>
      {#if d.notions.length > 0}
        <ul>
          {#each d.notions as n (n.id)}
            <li>
              <a href="/referentiel/{n.domain}/{n.id.split('.')[1]}"><b>{n.title}</b></a>
              <span class="small muted">· niveau {n.level} · {n.minutes} min</span>
              <p class="small">{n.summary}</p>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="small muted">Pas encore de fiche dans ce domaine.</p>
      {/if}
      {#if !data.q}
        <details>
          <summary class="small">Les 5 niveaux du domaine</summary>
          <ol class="small levels">
            {#each d.levels as l, i (i)}<li>{l}</li>{/each}
          </ol>
        </details>
      {/if}
    </section>
  {/if}
{/each}

<style>
  .search {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }
  .search input {
    flex: 1 1 240px;
    width: auto;
  }
  .sr {
    position: absolute;
    left: -9999px;
  }
  .dom h2 {
    margin: 0;
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 10px 0 0;
    display: grid;
    gap: 10px;
  }
  li p {
    margin: 2px 0 0;
  }
  li a {
    color: inherit;
  }
  details {
    margin-top: 10px;
  }
  summary {
    cursor: pointer;
    color: var(--soft);
  }
  .levels {
    margin: 6px 0 0;
    padding-left: 22px;
  }
</style>
