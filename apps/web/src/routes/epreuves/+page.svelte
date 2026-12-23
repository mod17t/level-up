<script lang="ts">
  import { enhance } from '$app/forms';
  let { data, form } = $props();

  const day = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const when = (iso: string) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const pct = (n: number) => `${n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
</script>

<svelte:head><title>Épreuves · Level Up</title></svelte:head>

<h1>Épreuves de passage</h1>
<p class="lead">
  Chaque niveau s'obtient par une épreuve : sans IA, chronométrée, sur des sujets que tu n'as jamais vus. Ton niveau actuel : <b>{data.level}</b>. Un niveau
  obtenu est acquis pour toujours.
</p>

{#each data.exams as exam (exam.level)}
  <section class="panel exam" aria-labelledby="exam-{exam.level}">
    <div class="top">
      <h2 id="exam-{exam.level}">{exam.title}</h2>
      {#if exam.obtainedAt}<span class="tag ok">Réussie le {day(exam.obtainedAt)}</span>
      {:else if exam.open}<span class="tag live">En cours</span>{/if}
    </div>
    <p class="row small">
      <span class="tag noai">Sans IA</span>
      <span class="tag">{Math.floor(exam.minutes / 60)} h{exam.minutes % 60 ? ` ${exam.minutes % 60} min` : ''}</span>
      <span class="tag">Réussite à {exam.passPercent} %</span>
    </p>

    <div class="cols">
      <div>
        <h3>Au programme</h3>
        <ul class="sections">
          {#each exam.sections as s (s.id)}<li><b>{s.count} × {s.title}</b> <span class="small muted">{s.about}</span></li>{/each}
        </ul>
        <div class="prose small">{@html exam.introHtml}</div>
      </div>
      <div>
        <h3>Pour l'ouvrir</h3>
        <ul class="checks">
          <li class:done={exam.conditions.seasons.done === exam.conditions.seasons.total && exam.conditions.seasons.total > 0}>
            Terminer le contenu du niveau {exam.level - 1} : {exam.conditions.seasons.done}/{exam.conditions.seasons.total} saison{exam.conditions.seasons
              .total > 1
              ? 's'
              : ''}
          </li>
          <li class:done={exam.conditions.notions.acquired === exam.conditions.notions.total}>
            Notions du niveau {exam.level - 1} au moins acquises : {exam.conditions.notions.acquired}/{exam.conditions.notions.total}
          </li>
        </ul>
        {#if exam.conditions.notions.missing.length > 0 && !exam.obtainedAt}
          <p class="small muted">
            À consolider : {exam.conditions.notions.missing.map((n) => n.title).join(', ')}{exam.conditions.notions.total - exam.conditions.notions.acquired >
            exam.conditions.notions.missing.length
              ? '…'
              : ''}
          </p>
        {/if}

        {#if exam.open}
          <p>Tentative en cours, jusqu'à <b>{when(exam.open.deadline)}</b>.</p>
          <a class="btn go" href="/epreuves/{exam.level}">Reprendre l'épreuve</a>
        {:else if !exam.blocked}
          <form method="POST" action="?/start" use:enhance class="start">
            <input type="hidden" name="level" value={exam.level} />
            <label class="confirm"
              ><input type="checkbox" name="confirm" required /> Je commence maintenant, sans aide extérieure ni IA. J'ai {exam.minutes} minutes devant moi.</label
            >
            <button class="btn go" type="submit">Commencer l'épreuve</button>
          </form>
        {:else if exam.nextAllowedAt}
          <p class="small">
            Nouvelle tentative possible à partir du <b>{when(exam.nextAllowedAt)}</b>, en priorité sur des sujets que tu n'as pas encore vus. D'ici là,
            consolide les notions où tu as perdu des points.
          </p>
        {:else if !exam.obtainedAt}
          <p class="small muted">{exam.blocked}</p>
        {/if}
        {#if form?.error && 'level' in form && form.level === exam.level}<p class="error" role="alert">{form.error}</p>{/if}
      </div>
    </div>

    {#if exam.history.length > 0}
      <h3>Tes tentatives</h3>
      <ul class="history">
        {#each exam.history as a (a.id)}
          <li>
            <span>{day(a.startedAt)}</span>
            <b>{pct(a.score)}</b>
            <span class="tag" class:ok={a.passed}>{a.passed ? 'Réussie' : 'Pas encore'}</span>
          </li>
        {/each}
      </ul>
      {#if !exam.open}<a class="small" href="/epreuves/{exam.level}">Détail de la dernière tentative</a>{/if}
    {/if}
  </section>
{/each}

<style>
  .exam {
    margin-top: 16px;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .top h2 {
    margin: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .cols {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 24px;
  }
  .sections {
    padding-left: 18px;
    display: grid;
    gap: 6px;
  }
  .sections span {
    display: block;
  }
  .checks {
    padding-left: 0;
    list-style: none;
    display: grid;
    gap: 6px;
  }
  .checks li::before {
    content: '○ ';
    color: var(--soft);
  }
  .checks li.done::before {
    content: '✓ ';
    color: var(--ok);
  }
  .start {
    display: grid;
    gap: 12px;
  }
  .confirm {
    display: flex;
    gap: 8px;
    align-items: start;
    font-weight: 400;
  }
  .confirm input {
    width: auto;
    margin-top: 4px;
  }
  .history {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .history li {
    display: flex;
    gap: 12px;
    align-items: center;
    flex-wrap: wrap;
  }
  .tag.ok {
    background: var(--okbg);
  }
  .tag.live {
    background: var(--plane);
    border: 1px solid var(--ink);
  }
  @media (max-width: 900px) {
    .cols {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
