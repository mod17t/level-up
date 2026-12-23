<script lang="ts">
  let { data } = $props();
  const STATUS: Record<string, string> = { not_started: 'À construire', in_progress: 'En cours', done: 'Terminé' };
  const PART: Record<string, string> = { A: 'Partie A · Claude à 200 %', B: 'Partie B · Au-delà de Claude' };
  const hours = (m: number) => (m < 60 ? `${m} min` : `≈ ${Math.round(m / 30) / 2} h`.replace('.', ','));
  const day = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
</script>

<svelte:head><title>Atelier IA · Level Up</title></svelte:head>

<h1>Atelier IA</h1>
<p class="lead">
  Le parcours loisir : des projets à construire avec Claude Code, pour le plaisir. Ici, pas de note, pas de révision, pas de pression. Chaque projet distingue <b
    >le geste</b
  >
  (l'outil du moment, qui change vite) de
  <b>ce qui reste</b> (le concept durable). Des vérificateurs relisent tes fichiers sans appeler aucune IA ; le reste se coche dans une checklist de démonstration.
</p>

{#each data.parts as part (part.part)}
  <section aria-labelledby="partie-{part.part}">
    <h2 id="partie-{part.part}">{PART[part.part]}</h2>
    <ol class="projects">
      {#each part.projects as p (p.slug)}
        <li>
          <a class="panel project" href="/atelier/{p.slug}">
            <div class="top">
              <span class="num">Projet {p.number}</span>
              <span class="tag st-{p.status}">{STATUS[p.status]}</span>
              {#if p.optional}<span class="tag">Optionnel</span>{/if}
              <span class="small muted">{hours(p.minutes)}</span>
            </div>
            <h3>{p.title}</h3>
            <p class="small">{p.build}</p>
            <p class="small muted lasting">{p.lasting}</p>
            {#if p.status !== 'not_started'}
              <progress value={p.checked} max={p.total} aria-label="Checklist cochée"></progress>
              <span class="small muted">Checklist : {p.checked}/{p.total}</span>
            {/if}
          </a>
        </li>
      {/each}
    </ol>
  </section>
{/each}

<section class="panel gallery" aria-labelledby="galerie">
  <h2 id="galerie">Galerie</h2>
  {#if data.gallery.length === 0}
    <p class="muted">Tes projets terminés apparaîtront ici, avec ce que tu en as retenu. Termine un projet, puis ajoute-le à la galerie depuis sa page.</p>
  {:else}
    <ul class="shows">
      {#each data.gallery as g (g.slug)}
        <li>
          <a href="/atelier/{g.slug}"><b>Projet {g.number} · {g.title}</b></a>
          <span class="small muted">terminé le {day(g.completedAt)}</span>
          {#if g.notes}<p class="notes">{g.notes}</p>{/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  section {
    margin-top: 20px;
  }
  .projects {
    list-style: none;
    padding: 0;
    margin: 10px 0 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 12px;
  }
  .project {
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-decoration: none;
    height: 100%;
  }
  .project:hover {
    border-color: var(--ink);
  }
  .project h3 {
    margin: 2px 0 0;
  }
  .project p {
    margin: 0;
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
  .lasting {
    font-style: italic;
  }
  .st-done {
    border-color: var(--ok);
    color: var(--ok);
  }
  .st-in_progress {
    border-color: var(--ink);
  }
  progress {
    max-width: 260px;
    margin-top: 6px;
  }
  .gallery h2 {
    margin: 0;
  }
  .shows {
    list-style: none;
    padding: 0;
    margin: 10px 0 0;
    display: grid;
    gap: 12px;
  }
  .shows li {
    display: flex;
    flex-direction: column;
    gap: 2px;
    border-left: 3px solid var(--ok);
    padding-left: 12px;
  }
  .shows a {
    color: inherit;
  }
  .notes {
    margin: 4px 0 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
