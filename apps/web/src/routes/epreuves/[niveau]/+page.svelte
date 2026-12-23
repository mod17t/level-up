<script lang="ts">
  import { onMount } from 'svelte';
  import { invalidateAll } from '$app/navigation';
  import Subject from './Subject.svelte';
  let { data, form } = $props();

  const pct = (n: number) => `${n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
  const when = (iso: string) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

  // Chrono : affiché d'après l'heure du serveur (l'horloge de l'appareil peut être décalée). Le serveur reste seul juge.
  let remaining = $state<number | null>(null);
  onMount(() => {
    if (data.state !== 'open') return;
    const offset = new Date(data.serverNow).getTime() - Date.now();
    const deadline = new Date(data.deadline).getTime();
    let reloadAt: number | null = null;
    const tick = () => {
      remaining = Math.max(0, deadline - (Date.now() + offset));
      // Passé la marge réseau du serveur (quelques secondes), la tentative est close : on affiche la note.
      if (remaining === 0 && reloadAt === null) reloadAt = Date.now() + data.graceMs + 2_000;
      if (reloadAt !== null && Date.now() >= reloadAt) {
        reloadAt = Infinity;
        void invalidateAll();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  });
  const clock = (ms: number) => {
    const s = Math.ceil(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return `${h} h ${String(m).padStart(2, '0')} min ${String(s % 60).padStart(2, '0')} s`;
  };
  const over = $derived(remaining === 0);
  const formFor = (slug: string) => (form && 'slug' in form && form.slug === slug ? form : null);
</script>

<svelte:head><title>{data.title} · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane"><a href="/epreuves">Épreuves</a> › {data.title}</nav>

{#if data.state === 'open'}
  <div class="bar">
    <h1>{data.title}</h1>
    <p class="clock" class:low={remaining !== null && remaining < 10 * 60_000} role="timer" aria-live="off">
      {#if remaining === null}Temps restant…{:else if over}Temps écoulé{:else}Temps restant : <b>{clock(remaining)}</b>{/if}
    </p>
  </div>
  {#if over}<p class="error" role="alert">Le temps est écoulé. Ta note s'affiche dans un instant : seules tes vérifications enregistrées comptent.</p>{/if}

  <nav class="subjects" aria-label="Sujets de l'épreuve">
    {#each data.subjects as s (s.slug)}
      <a href="?sujet={s.number}" aria-current={s.number === data.current.number ? 'page' : undefined}>
        <span class="n">{s.number}</span>
        <span class="t"><span class="small muted">{s.section}</span>{s.title}</span>
        <span class="v" title={s.verified ? 'Vérifié' : 'Pas encore vérifié'}
          >{s.verified ? '✓' : '·'}<span class="sr-only">{s.verified ? 'vérifié' : 'pas encore vérifié'}</span></span
        >
      </a>
    {/each}
  </nav>

  <h2 class="subject-title">Sujet {data.current.number} · {data.current.exercise.title} <span class="small muted">{data.current.section}</span></h2>
  {#key data.current.exercise.slug}
    {@const f = formFor(data.current.exercise.slug)}
    <Subject
      exercise={data.current.exercise}
      number={data.current.number}
      draft={f && 'code' in f ? (f.code ?? null) : data.current.draft}
      live={f && 'live' in f ? (f.live ?? null) : data.current.live}
      error={f && 'error' in f ? (f.error ?? null) : null}
      {over}
    />
  {/key}

  <details class="panel end">
    <summary>Terminer l'épreuve maintenant</summary>
    <p class="small">Tes sujets non vérifiés compteront zéro. {data.subjects.filter((s) => !s.verified).length} sujet(s) pas encore vérifié(s).</p>
    <form method="POST" action="?/finish"><button class="btn" type="submit">Terminer et voir ma note</button></form>
  </details>
{:else}
  <h1>{data.title}</h1>
  <section class="panel verdict" class:pass={data.passed}>
    <p class="big">{pct(data.score)}</p>
    <div>
      {#if data.passed}
        <h2>Épreuve réussie : niveau {data.level} obtenu</h2>
        <p>Il est acquis pour toujours. La suite du parcours t'attend.</p>
      {:else}
        <h2>Pas encore : il fallait {data.passPercent} %</h2>
        <p>
          Nouvelle tentative possible à partir du <b>{when(data.retakeAt!)}</b>, en priorité sur des sujets que tu n'as pas encore vus. Regarde où tu as perdu
          des points et consolide ces notions d'ici là.
        </p>
      {/if}
      <p class="small muted">Commencée le {when(data.startedAt)}, terminée le {when(data.finishedAt)}.</p>
    </div>
  </section>

  <h2>Détail par sujet</h2>
  <p class="small muted">Les sujets d'épreuve restent réservés aux épreuves : leur solution n'est pas publiée.</p>
  {#each data.results as r (r.slug)}
    <section class="panel result">
      <div class="rhead">
        <h3>{r.number}. {r.title} <span class="small muted">{r.section}</span></h3>
        <b>{pct(r.score)}</b>
      </div>
      {#if !r.verified}<p class="small muted">Jamais vérifié.</p>
      {:else if r.error}<p class="small muted">Le code n'a pas pu être exécuté lors de la dernière vérification.</p>{/if}
      {#if r.checks.length}
        <ul class="checks">
          {#each r.checks as c, i (i)}<li class:done={c.passed}>
              {c.label}{#if c.hidden}
                <span class="tag">caché</span>{/if}<span class="sr-only">{c.passed ? ' : réussi' : ' : échoué'}</span>
            </li>{/each}
        </ul>
      {/if}
    </section>
  {/each}
  <p><a class="btn" href="/epreuves">Retour aux épreuves</a> <a class="btn ghost" href="/competences">Mes compétences</a></p>
{/if}

<style>
  .crumb {
    font-size: 14px;
    color: var(--soft);
    margin-bottom: 8px;
  }
  .crumb a {
    color: inherit;
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    position: sticky;
    top: 0;
    background: var(--bg);
    padding: 8px 0;
    z-index: 2;
  }
  .bar h1 {
    margin: 0;
  }
  .clock {
    margin: 0;
    font-variant-numeric: tabular-nums;
    padding: 6px 12px;
    border-radius: 8px;
    background: var(--plane);
  }
  .clock.low {
    outline: 2px solid var(--ko);
  }
  .subjects {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 8px;
    margin: 12px 0 20px;
  }
  .subjects a {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 8px;
    align-items: center;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: 8px;
    color: inherit;
    text-decoration: none;
  }
  .subjects a[aria-current='page'] {
    border-color: var(--ink);
    background: var(--plane);
  }
  .subjects .n {
    font-weight: 700;
  }
  .subjects .t {
    display: grid;
    font-size: 14px;
  }
  .subjects .v {
    color: var(--ok);
    font-weight: 700;
  }
  .subject-title {
    margin-top: 0;
  }
  @media (max-width: 900px) {
    .bar {
      position: static;
    }
  }
  .end {
    margin-top: 24px;
  }
  .end summary {
    cursor: pointer;
    font-weight: 600;
  }
  .verdict {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 24px;
    align-items: center;
  }
  .verdict.pass {
    background: var(--okbg);
  }
  .verdict h2 {
    margin-top: 0;
  }
  .big {
    font-size: 40px;
    font-weight: 700;
    margin: 0;
  }
  .result {
    margin-top: 10px;
  }
  .rhead {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    align-items: baseline;
  }
  .rhead h3 {
    margin: 0;
  }
  .rhead b {
    white-space: nowrap;
  }
  .checks {
    margin: 8px 0 0;
    padding-left: 0;
    list-style: none;
  }
  .checks li {
    padding: 3px 0 3px 26px;
    position: relative;
  }
  .checks li::before {
    content: '✕';
    position: absolute;
    left: 4px;
    color: var(--ko);
  }
  .checks li.done::before {
    content: '✓';
    color: var(--ok);
    font-weight: 700;
  }
  @media (max-width: 600px) {
    .verdict {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
