<script lang="ts">
  // Problème de Parsons : construire la solution en choisissant des lignes et en les ordonnant.
  // Tout se fait au clavier ou à la souris par des boutons (pas de glisser-déposer obligatoire).
  let { lines, language, value = $bindable('') }: { lines: { id: string; text: string }[]; language: string; value?: string } = $props();

  function initial(): string[] {
    try {
      const ids = (JSON.parse(value) as { lines?: string[] }).lines ?? [];
      const known = new Set(lines.map((l) => l.id));
      return ids.filter((id) => known.has(id));
    } catch {
      return [];
    }
  }
  let placed = $state<string[]>(initial());
  $effect(() => {
    value = JSON.stringify({ lines: placed });
  });

  const text = (id: string) => lines.find((l) => l.id === id)?.text ?? '';
  const available = $derived(lines.filter((l) => !placed.includes(l.id)));
  let announce = $state('');

  function add(id: string) {
    placed = [...placed, id];
    announce = `Ligne ajoutée en position ${placed.length}.`;
  }
  function remove(i: number) {
    placed = placed.filter((_, j) => j !== i);
    announce = 'Ligne retirée.';
  }
  function move(i: number, delta: number) {
    const j = i + delta;
    if (j < 0 || j >= placed.length) return;
    const next = [...placed];
    [next[i], next[j]] = [next[j] as string, next[i] as string];
    placed = next;
    announce = `Ligne déplacée en position ${j + 1}.`;
  }
</script>

<div class="parsons">
  <section aria-labelledby="pool-title">
    <h3 id="pool-title">Lignes disponibles <span class="muted small">(certaines sont des intrus)</span></h3>
    {#if available.length === 0}<p class="small muted">Toutes les lignes sont placées.</p>{/if}
    <ul>
      {#each available as l (l.id)}
        <li><code>{l.text}</code><button type="button" class="btn ghost mini" onclick={() => add(l.id)} aria-label="Ajouter : {l.text}">Ajouter</button></li>
      {/each}
    </ul>
  </section>
  <section aria-labelledby="sol-title">
    <h3 id="sol-title">Ta solution <span class="muted small">({language})</span></h3>
    {#if placed.length === 0}<p class="small muted">Ajoute des lignes, puis remets-les dans l'ordre.</p>{/if}
    <ol>
      {#each placed as id, i (id)}
        <li>
          <code>{text(id)}</code>
          <span class="acts">
            <button type="button" class="btn ghost mini" onclick={() => move(i, -1)} disabled={i === 0} aria-label="Monter : {text(id)}">↑</button>
            <button type="button" class="btn ghost mini" onclick={() => move(i, 1)} disabled={i === placed.length - 1} aria-label="Descendre : {text(id)}"
              >↓</button
            >
            <button type="button" class="btn ghost mini" onclick={() => remove(i)} aria-label="Retirer : {text(id)}">Retirer</button>
          </span>
          <input type="hidden" name="line" value={id} />
        </li>
      {/each}
    </ol>
  </section>
  <p class="sr" aria-live="polite">{announce}</p>
</div>

<style>
  .parsons {
    display: grid;
    gap: 14px;
    padding: 14px;
  }
  h3 {
    font-size: 15px;
  }
  ul,
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 6px 8px;
    background: var(--bg);
  }
  ol {
    counter-reset: n;
  }
  ol li {
    grid-template-columns: 22px minmax(0, 1fr) auto;
    counter-increment: n;
  }
  ol li::before {
    content: counter(n);
    color: var(--soft);
    font-size: 13px;
    text-align: right;
  }
  code {
    white-space: pre;
    overflow-x: auto;
    font-size: 14px;
  }
  .acts {
    display: flex;
    gap: 4px;
  }
  .mini {
    min-height: 36px;
    padding: 4px 10px;
    font-size: 14px;
  }
  .sr {
    position: absolute;
    left: -9999px;
  }
</style>
