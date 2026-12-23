<script lang="ts">
  interface Item {
    slug: string;
    title: string;
    typeLabel: string;
    context: string;
    estimatedMinutes: number | null;
    state: string;
    pattern: string | null;
    /** Précision affichée avant le contexte (langage, saison conseillée…). */
    note?: string | null;
  }
  let { items }: { items: Item[] } = $props();
  const STATE: Record<string, string> = { not_started: 'À faire', in_progress: 'En cours', parked: 'De côté', succeeded: 'Réussi' };
</script>

<ol class="ex">
  {#each items as e (e.slug)}
    <li>
      <a href="/exercices/{e.slug}">
        <span class="st st-{e.state}" aria-hidden="true">{e.state === 'succeeded' ? '✓' : e.state === 'not_started' ? '' : '•'}</span>
        <span class="t">{e.title}</span>
        <span class="meta small muted"
          >{e.note ? `${e.note} · ` : ''}{e.context}{e.estimatedMinutes ? ` · ≈ ${e.estimatedMinutes} min` : ''}{#if e.pattern}
            · motif : <b class="pattern">{e.pattern}</b>{/if}</span
        >
        <span class="small state">{STATE[e.state]}</span>
      </a>
    </li>
  {/each}
</ol>

<style>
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
  .pattern {
    color: var(--ink);
  }
</style>
