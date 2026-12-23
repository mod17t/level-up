<script lang="ts">
  import { enhance } from '$app/forms';
  let { data, form } = $props();
  const p = $derived(data.project);
  const v = $derived(data.view);
  const MARK = { ok: '✓', warn: '!', fail: '✗' } as const;
  const STATUS_FR = { ok: 'réussi', warn: 'à améliorer', fail: 'échec' } as const;
  const keep =
    () =>
    async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) =>
      update({ reset: false });
  const day = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const summary = (path: string) => {
    const checks = v.report[path];
    if (!checks) return null;
    const failed = checks.filter((c) => c.status === 'fail').length;
    const warned = checks.filter((c) => c.status === 'warn').length;
    return failed ? `${failed} échec${failed > 1 ? 's' : ''}` : warned ? `tout passe, ${warned} conseil${warned > 1 ? 's' : ''}` : 'tout passe';
  };
</script>

<svelte:head><title>Projet {p.number} · {p.title} · Atelier IA · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane"><a href="/atelier">Atelier IA</a> › Projet {p.number}</nav>
<div class="row between">
  <h1>{p.title}</h1>
  <div class="row">
    {#if v.status === 'done'}<span class="tag done">Terminé</span>{:else if v.status === 'in_progress'}<span class="tag">En cours</span>{/if}
    {#if p.optional}<span class="tag">Optionnel</span>{/if}
  </div>
</div>
<p class="lead">{p.build}</p>

<div class="pair">
  <div class="panel plane">
    <h2 class="small-h">Le geste</h2>
    <p>{p.gesture}</p>
    <p class="small muted">
      Vérifié le {new Date(`${p.verifiedOn}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}. Les
      outils changent vite : en cas de doute, la documentation officielle {p.part === 'A' ? 'de Claude Code' : 'de chaque outil'} fait foi.
    </p>
  </div>
  <div class="panel plane">
    <h2 class="small-h">Ce qui reste</h2>
    <p>{p.lasting}</p>
  </div>
</div>

{#if form && 'error' in form && form.error}<p class="error" role="alert">{form.error}</p>{/if}

<section class="panel brief"><div class="prose">{@html p.briefHtml}</div></section>

{#if p.files.length}
  <section class="panel" aria-labelledby="fichiers">
    <h2 id="fichiers">Tes fichiers</h2>
    <p class="small muted">
      Colle le contenu de tes fichiers : ils sont relus automatiquement, sans IA et sans être exécutés. Un « ! » est un conseil ; seul un « ✗ » empêche de
      terminer le projet. N'y mets jamais de vrai secret.
    </p>
    <form method="POST" action="?/verify" use:enhance={keep}>
      {#each p.files as f (f.path)}
        <div class="file">
          <label for="f-{f.path}"><code>{f.path}</code></label>
          <p class="small muted">
            {f.purpose}{f.simulations
              ? ` Le vérificateur rejoue ${f.simulations} situation${f.simulations > 1 ? 's' : ''} simulée${f.simulations > 1 ? 's' : ''}.`
              : ''}
          </p>
          <textarea id="f-{f.path}" name="file:{f.path}" rows="10" spellcheck="false" autocapitalize="off" autocomplete="off">{v.files[f.path] ?? ''}</textarea>
          {#if v.report[f.path]}
            <div class="report" aria-label="Rapport pour {f.path}">
              <p class="small"><b>{summary(f.path)}</b></p>
              <ul>
                {#each v.report[f.path] as c, i (i)}
                  <li class="c-{c.status}">
                    <span class="mark" aria-hidden="true">{MARK[c.status]}</span>
                    <span
                      ><span class="sr-only">{STATUS_FR[c.status]} : </span><b>{c.label}</b>{#if c.detail}<span class="detail"> · {c.detail}</span>{/if}</span
                    >
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </div>
      {/each}
      <button class="btn go" type="submit">Vérifier mes fichiers</button>
    </form>
  </section>
{/if}

<section class="panel" aria-labelledby="checklist">
  <h2 id="checklist">Checklist de démonstration</h2>
  <p class="small muted">Ce qu'aucun vérificateur ne peut voir : c'est toi qui le constates, et qui coches.</p>
  <form method="POST" action="?/checklist" use:enhance={keep}>
    <ul class="checklist">
      {#each p.checklist as item, i (item)}
        <li>
          <input type="checkbox" id="c-{i}" name="item" value={item} checked={v.checked.includes(item)} />
          <label for="c-{i}">{item}</label>
        </li>
      {/each}
    </ul>
    <button class="btn" type="submit">Enregistrer la checklist</button>
    {#if form && 'checklistSaved' in form}<span class="small muted" role="status">Enregistrée.</span>{/if}
  </form>
</section>

<section class="panel" aria-labelledby="notes">
  <h2 id="notes">Tes notes</h2>
  <p class="small muted">Ce que tu as construit, ce que tu as appris, ce que l'IA a raté. C'est ce qui apparaît dans la galerie.</p>
  <form method="POST" action="?/notes" use:enhance={keep}>
    <textarea name="notes" rows="6" maxlength={data.maxNotes} aria-labelledby="notes">{v.notes}</textarea>
    <button class="btn" type="submit">Enregistrer les notes</button>
    {#if form && 'notesSaved' in form}<span class="small muted" role="status">Enregistrées.</span>{/if}
  </form>
</section>

<section class="panel finish" aria-labelledby="fin">
  <h2 id="fin">Terminer</h2>
  {#if v.status === 'done' && v.completedAt}
    <p><b>Projet terminé le {day(new Date(v.completedAt))}.</b></p>
    <div class="row">
      <form method="POST" action="?/gallery" use:enhance>
        <input type="hidden" name="show" value={v.inGallery ? 'false' : 'true'} />
        <button class="btn go" type="submit">{v.inGallery ? 'Retirer de la galerie' : 'Ajouter à la galerie'}</button>
      </form>
      <form method="POST" action="?/reopen" use:enhance>
        <button class="btn" type="submit">Rouvrir pour l'améliorer</button>
      </form>
    </div>
  {:else}
    {#if v.missing.length}
      <p>Il reste :</p>
      <ul>
        {#each v.missing as m (m)}<li>{m}</li>{/each}
      </ul>
    {:else}
      <p>Tout est prêt.</p>
    {/if}
    <form method="POST" action="?/complete" use:enhance>
      <button class="btn go" type="submit" disabled={v.missing.length > 0}>Marquer le projet comme terminé</button>
    </form>
  {/if}
</section>

<style>
  .crumb {
    font-size: 14px;
    color: var(--soft);
    margin-bottom: 8px;
  }
  .crumb a {
    color: inherit;
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 12px;
    margin: 12px 0;
  }
  .pair p {
    margin: 4px 0 0;
  }
  .small-h {
    font-size: 15px;
    margin: 0;
  }
  section {
    margin-top: 16px;
  }
  section h2 {
    margin-top: 0;
  }
  .brief :global(table) {
    width: 100%;
    border-collapse: collapse;
    display: block;
    overflow-x: auto;
  }
  .brief :global(th),
  .brief :global(td) {
    text-align: left;
    padding: 6px 8px;
    border-bottom: 1px solid var(--line);
    vertical-align: top;
  }
  .file {
    margin: 14px 0;
  }
  .file p {
    margin: 2px 0 6px;
  }
  textarea {
    width: 100%;
    box-sizing: border-box;
    font-family: var(--mono);
    font-size: 13px;
    padding: 10px;
    border-radius: 8px;
    border: 1px solid var(--line);
    background: var(--bg);
    color: var(--ink);
    resize: vertical;
  }
  .report {
    margin-top: 8px;
  }
  .report p {
    margin: 0 0 4px;
  }
  .report ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 4px;
  }
  .report li {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    gap: 6px;
    font-size: 14px;
    overflow-wrap: anywhere;
  }
  .mark {
    font-weight: 700;
    text-align: center;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    line-height: 20px;
    font-size: 12px;
    border: 2px solid var(--line);
  }
  .c-ok .mark {
    background: var(--ok);
    border-color: var(--ok);
    color: var(--bg);
  }
  .c-warn .mark {
    border-color: var(--ink);
  }
  .c-fail .mark {
    background: var(--ko);
    border-color: var(--ko);
    color: var(--bg);
  }
  .detail {
    color: var(--soft);
  }
  .checklist {
    list-style: none;
    padding: 0;
    margin: 0 0 12px;
    display: grid;
    gap: 8px;
  }
  .checklist li {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    gap: 8px;
    align-items: start;
  }
  .checklist input {
    margin-top: 3px;
    width: 18px;
    height: 18px;
  }
  .done {
    border-color: var(--ok);
    color: var(--ok);
  }
  .finish ul {
    margin-top: 0;
  }
  form .btn {
    margin-top: 8px;
  }
</style>
