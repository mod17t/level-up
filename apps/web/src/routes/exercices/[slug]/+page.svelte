<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { enhance } from '$app/forms';
  import type { SubmitFunction } from '$app/forms';
  import Results from '#lib/components/Results.svelte';
  import AnswerInput from '#lib/components/AnswerInput.svelte';
  import CodeBlock from '#lib/components/CodeBlock.svelte';
  import Chrono from '#lib/components/Chrono.svelte';
  import { createDraftStore } from '#lib/drafts.ts';
  import { PHASE } from '#lib/phases.ts';

  let { data, form } = $props();

  const challenge = $derived(form?.challenge ?? data.challenge);
  const ex = $derived(data.exercise);
  let code = $state(data.challenge.draft ?? data.exercise.starter);
  let pending = $state(false);
  let clientError = $state<string | null>(null);
  let restored = $state(false);
  // Nom du fichier affiché au-dessus de l'éditeur.
  const fileLabel = $derived.by(() => {
    if (ex.fileName) return ex.fileName;
    const base = ex.subject?.path.split('/').pop() ?? '';
    if (ex.subject) return ex.type === 'python' ? `tests/test_${base}` : `tests/${base.replace('.php', 'Test.php')}`;
    return ex.type === 'php' ? 'solution.php' : ex.type === 'python' ? 'solution.py' : ex.type === 'sql' ? 'requete.sql' : ex.engineLabel;
  });
  const isCode = $derived(ex.type === 'php' || ex.type === 'python' || ex.type === 'java' || ex.type === 'c' || ex.type === 'sql');
  const where = $derived(data.where);
  const hints = $derived(form && 'hints' in form && form.hints ? form.hints : challenge.hints);
  const DIFFICULTY: Record<string, string> = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile' };

  // Brouillon local (ce navigateur seulement) : rien n'est perdu si la page est rechargée, fermée ou si le serveur échoue.
  const drafts = $derived(createDraftStore(data.exercise.slug));
  let ready = false;
  // Petits écrans : l'énoncé et la réponse deviennent deux onglets (sans JavaScript, ils restent l'un sous l'autre).
  let tabbed = $state(false);
  let tab = $state<'enonce' | 'reponse'>('enonce');
  let isMac = $state(false);
  let formEl = $state<HTMLFormElement>();
  let submitEl = $state<HTMLButtonElement>();
  let resultsEl = $state<HTMLElement>();
  onMount(() => {
    const narrow = window.matchMedia('(max-width: 900px)');
    const sync = () => (tabbed = narrow.matches);
    sync();
    narrow.addEventListener('change', sync);
    isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    // Après une correction (rechargement compris), on revient sur la réponse.
    if (data.challenge.lastResult) tab = 'reponse';
    const local = drafts.restore(data.challenge.draft);
    if (local !== null && local !== code) {
      code = local;
      restored = true;
    }
    ready = true;
    return () => narrow.removeEventListener('change', sync);
  });

  /** Ctrl + Entrée (⌘ + Entrée sur Mac) : soumettre, même depuis l'éditeur. */
  function shortcut(e: KeyboardEvent) {
    if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!pending) formEl?.requestSubmit(submitEl);
  }

  /** Amène le résultat à l'écran s'il n'y est pas déjà. */
  async function showResults() {
    tab = 'reponse';
    await tick();
    const box = resultsEl?.getBoundingClientRect();
    if (box && (box.top < 0 || box.top > window.innerHeight - 80)) resultsEl?.scrollIntoView({ block: 'start' });
  }
  $effect(() => {
    const current = code;
    if (ready) drafts.save(current, data.challenge.draft);
  });

  /** Délai côté navigateur, au-delà du délai maximal de la fonction (120 s) : jamais de « Correction en cours… » bloqué. */
  const CLIENT_TIMEOUT_MS = 135_000;

  const errorMessage = (status: number | undefined) =>
    status === 504 || status === 408
      ? 'La correction a pris trop de temps et a été interrompue. Ton code est conservé : réessaie dans un instant.'
      : status && status >= 500
        ? `Le serveur a rencontré une erreur (${status}). Ton code est conservé : réessaie dans un instant.`
        : 'Le serveur est injoignable (connexion perdue ?). Ton code est conservé : réessaie dès que la connexion revient.';

  const submit: SubmitFunction = ({ cancel, controller }) => {
    if (pending) {
      cancel();
      return;
    }
    pending = true;
    clientError = null;
    drafts.save(code, data.challenge.draft, true);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      pending = false;
      clientError = errorMessage(504);
      controller.abort();
    }, CLIENT_TIMEOUT_MS);
    return async ({ result, update }) => {
      clearTimeout(timer);
      if (timedOut) return;
      try {
        if (result.type === 'error') {
          // Ne pas remplacer la page par la page d'erreur : le code tapé serait perdu de vue.
          // Statut de la réponse, ou de l'erreur reconstruite par SvelteKit (réponse non JSON d'un proxy : 504…).
          // Sans réponse du tout (réseau coupé), SvelteKit renvoie « Internal Error » sans statut de réponse.
          const error = result.error as { status?: number; message?: string } | undefined;
          const responded = ('status' in result && result.status) || (error?.message !== 'Internal Error' ? error?.status : undefined);
          clientError = errorMessage(responded || undefined);
          return;
        }
        await update({ reset: false });
        if (result.type === 'success' || result.type === 'redirect') drafts.clear();
        if (result.type === 'success') {
          pending = false;
          await showResults();
        }
      } catch {
        clientError = errorMessage(undefined);
      } finally {
        pending = false;
      }
    };
  };
</script>

<svelte:head><title>{ex.title} · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane">
  {#if where.season}
    <a href="/parcours">Parcours</a> › <a href="/parcours/{where.season.slug}">Saison {where.season.number} · {where.season.title}</a>
    {#if where.step}
      › <a href="/parcours/{where.season.slug}/{where.step.slug}">Étape {where.step.number} · {where.step.title}</a>{/if}
  {:else if where.kind === 'gym'}<a href="/gym">Gym algo</a>
  {:else if where.kind === 'sql-du-jour'}<a href="/sql-du-jour">SQL du jour</a>
  {:else}<a href="/">Aujourd'hui</a>{/if}
</nav>
<header class="head">
  <div>
    <p class="kicker">{PHASE[ex.scaffold]?.label ?? ex.scaffold} · {ex.context}</p>
    <h1>{ex.title}</h1>
    <p class="meta">
      {#if ex.estimatedMinutes}<span>≈ {ex.estimatedMinutes} min</span>{/if}
      {#if ex.difficulty}<span>{DIFFICULTY[ex.difficulty]}</span>{/if}
      <span class="mono">{ex.engineLabel}</span>
      {#if ex.aiPolicy === 'no-ai'}<span class="tag noai" title="Ce challenge se fait sans assistant d'IA">Sans IA</span>{/if}
    </p>
  </div>
</header>

{#if where.kind === 'gym' && challenge.state !== 'succeeded'}<Chrono minutes={ex.estimatedMinutes ?? null} />{/if}

{#if where.siblings.length > 1 && where.season && where.step}
  <nav class="strip" aria-label="Challenges de l'étape {where.step.number}">
    <ol>
      {#each where.siblings as sib, i (sib.slug)}
        <li>
          <a
            href="/exercices/{sib.slug}"
            class="sib sib-{sib.state}"
            aria-current={sib.state === 'current' ? 'page' : undefined}
            title="{PHASE[sib.scaffold]?.label} · {sib.title}"
          >
            <span class="dot" aria-hidden="true">{sib.state === 'succeeded' ? '✓' : i + 1}</span>
            <span class="lbl">{sib.title}</span>
            {#if sib.state === 'succeeded'}<span class="sr-only">(réussi)</span>{/if}
          </a>
        </li>
      {/each}
    </ol>
  </nav>
{/if}

{#if challenge.state === 'succeeded'}
  <div class="win" role="status">
    <span class="check" aria-hidden="true">✓</span>
    <div>
      <b>Challenge réussi en {challenge.attemptCount} tentative{challenge.attemptCount > 1 ? 's' : ''}.</b>
      {challenge.why
        ? 'Réponds à la question « Pourquoi ? », puis compare avec la solution commentée, plus bas.'
        : 'La solution commentée est maintenant disponible, plus bas.'}
    </div>
    {#if where.next}<a class="btn go" href="/exercices/{where.next.slug}">Suivant : {where.next.title}</a>{/if}
  </div>
{/if}

{#if tabbed}
  <div class="tabs" role="tablist" aria-label="Challenge">
    <button type="button" role="tab" id="tab-enonce" aria-controls="pane-enonce" aria-selected={tab === 'enonce'} onclick={() => (tab = 'enonce')}
      >Énoncé</button
    >
    <button type="button" role="tab" id="tab-reponse" aria-controls="pane-reponse" aria-selected={tab === 'reponse'} onclick={() => (tab = 'reponse')}>
      Ta réponse
      {#if challenge.lastResult && !challenge.lastResult.error}
        <span class="count" class:all={challenge.lastResult.checks.every((c) => c.passed)}
          >{challenge.lastResult.checks.filter((c) => c.passed).length}/{challenge.lastResult.checks.length}</span
        >
      {/if}
    </button>
  </div>
{/if}

<div class="work" class:tabbed data-tab={tab}>
  <div class="ticket" id="pane-enonce" role={tabbed ? 'tabpanel' : undefined} aria-labelledby={tabbed ? 'tab-enonce' : undefined}>
    {#if ex.briefHtml}
      <details class="brief" open>
        <summary>À savoir pour ce challenge</summary>
        <div class="prose">{@html ex.briefHtml}</div>
        {#if where.season && where.step}<a class="small" href="/parcours/{where.season.slug}/{where.step.slug}">Revoir le cours de l'étape</a>{/if}
      </details>
    {/if}
    <div class="prose statement">{@html ex.statementHtml}</div>
    {#if ex.subject}
      <h3>Le code à tester</h3>
      <CodeBlock language={ex.language ?? 'php'} source={ex.subject.source} label={ex.subject.path} />
    {/if}
    {#if ex.hintCount > 0 && challenge.state !== 'succeeded'}
      <div class="hints">
        <h3>Aides d'orientation</h3>
        {#if hints.length > 0}
          <ol class="small">
            {#each hints as h, i (i)}<li>{h}</li>{/each}
          </ol>
        {/if}
        {#if !data.hintsEnabled}
          <p class="small muted">
            {ex.hintCount} aide{ex.hintCount > 1 ? 's' : ''} existe{ex.hintCount > 1 ? 'nt' : ''} pour ce challenge : des questions pour t'orienter, jamais la réponse.
            Elles sont désactivées ; tu peux les activer dans les <a href="/reglages">Réglages</a>.
          </p>
        {:else if hints.length < ex.hintCount}
          <form method="POST" action="?/hint" use:enhance>
            <button class="btn ghost" type="submit">Afficher une aide ({hints.length + 1}/{ex.hintCount})</button>
          </form>
          <p class="small muted">Une notion travaillée avec une aide reste « pratiquée » : elle passera « acquise » sur un challenge réussi sans aide.</p>
        {/if}
      </div>
    {:else}
      <p class="small muted">Aucune aide ne donne la réponse pendant un challenge. Tu peux le mettre de côté et y revenir.</p>
    {/if}
    {#if tabbed}<button type="button" class="btn go to-answer" onclick={() => (tab = 'reponse')}>Écrire ma réponse</button>{/if}
  </div>

  <div class="answer" id="pane-reponse" role={tabbed ? 'tabpanel' : undefined} aria-labelledby={tabbed ? 'tab-reponse' : undefined}>
    <form method="POST" action="?/submit" use:enhance={submit} aria-busy={pending} bind:this={formEl} onkeydowncapture={shortcut}>
      <div class="editor">
        <div class="edhead">
          <span class="mono">{fileLabel}</span>
          <span class="muted">Tentative {challenge.attemptCount + 1}</span>
        </div>
        <AnswerInput exercise={ex} bind:value={code} />
        <div class="edfoot">
          {#if challenge.state !== 'succeeded'}
            <button class="btn ghost" formaction="?/park" disabled={pending}>Mettre de côté</button>
          {:else}<span></span>{/if}
          <div class="send">
            <span class="kbd small muted" aria-hidden="true"><kbd>{isMac ? '⌘' : 'Ctrl'}</kbd> + <kbd>Entrée</kbd></span>
            <button class="btn go" type="submit" disabled={pending} bind:this={submitEl} aria-keyshortcuts="Control+Enter Meta+Enter"
              >{pending ? 'Correction en cours…' : 'Soumettre'}</button
            >
          </div>
        </div>
      </div>
    </form>
    {#if restored}<p class="small" role="status">Brouillon non envoyé restauré depuis ce navigateur.</p>{/if}
    {#if form && 'info' in form && form.info}<p class="small" role="status">{form.info}</p>{/if}
    {#if clientError}<p class="error" role="alert">{clientError}</p>
    {:else if form && 'error' in form && form.error}<p class="error" role="alert">{form.error}</p>{/if}
    <div class="results-anchor" bind:this={resultsEl}>
      {#if challenge.lastResult}
        <Results result={challenge.lastResult} />
      {:else if ex.type !== 'quiz'}
        <section class="planned" aria-labelledby="verifie">
          <h2 id="verifie">Ce qui sera vérifié</h2>
          <ul>
            {#each ex.visibleChecks as c (c)}<li><span class="o" aria-hidden="true"></span>{c}</li>{/each}
            {#if ex.hiddenCheckCount > 0}<li class="muted">
                <span class="o hid" aria-hidden="true"></span>{ex.hiddenCheckCount} vérification{ex.hiddenCheckCount > 1 ? 's' : ''} cachée{ex.hiddenCheckCount >
                1
                  ? 's'
                  : ''} : les cas limites, révélés à la correction
              </li>{/if}
          </ul>
        </section>
      {/if}
    </div>
  </div>
</div>

{#if challenge.why}
  <section class="panel why" aria-labelledby="why-title">
    <h2 id="why-title">Pourquoi ?</h2>
    <p class="q">{challenge.why.question}</p>
    {#if challenge.why.answer && !(form && 'whyError' in form)}
      <h3>Ta réponse</h3>
      <p class="answer">{challenge.why.answer}</p>
      {#if challenge.why.referenceHtml}
        <h3>L'explication de référence</h3>
        <div class="prose">{@html challenge.why.referenceHtml}</div>
        <p class="small muted">Compare : qu'avais-tu vu, qu'avais-tu manqué ?</p>
      {/if}
    {:else}
      <form
        method="POST"
        action="?/why"
        use:enhance={() =>
          async ({ update }) =>
            update({ reset: false })}
      >
        <label for="why">Explique avec tes mots (quelques phrases)</label>
        <textarea id="why" name="why" rows="4" required minlength="10"></textarea>
        {#if form && 'whyError' in form && form.whyError}<p class="error" role="alert">{form.whyError}</p>{/if}
        <button class="btn go" type="submit">Enregistrer et voir l'explication</button>
      </form>
    {/if}
  </section>
{/if}

{#if challenge.solution}
  <section class="panel solution">
    <h2>Solution commentée</h2>
    {#if challenge.pattern}<p class="pattern">Motif : <b>{challenge.pattern}</b>. Retiens-le : il revient dans d'autres problèmes.</p>{/if}
    {#if isCode}<pre><code>{challenge.solution.code}</code></pre>
    {:else}<pre class="plain">{challenge.solution.code}</pre>{/if}
    <div class="prose">{@html challenge.solution.commentaryHtml}</div>
  </section>
{/if}

<style>
  .pattern {
    margin: 0 0 10px;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--plane);
  }
  .crumb {
    font-size: 14px;
    color: var(--soft);
    margin-bottom: 8px;
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 14px;
  }
  .head h1 {
    margin: 0;
    font-size: clamp(26px, 2.6vw, 36px);
  }
  .kicker {
    margin: 0 0 4px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--soft);
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
    margin: 6px 0 0;
    font-size: 14px;
    color: var(--soft);
  }
  .meta .tag {
    color: var(--ink);
  }
  .meta .mono {
    font-size: 13px;
  }
  .strip {
    margin: -4px 0 14px;
    overflow-x: auto;
  }
  .strip ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    gap: 6px;
  }
  .sib {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px 6px 6px;
    border: 1px solid var(--line);
    border-radius: 99px;
    text-decoration: none;
    font-size: 14px;
    white-space: nowrap;
  }
  .sib:hover {
    border-color: var(--ink);
  }
  .sib .dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid var(--line);
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
    flex: none;
  }
  .sib-succeeded .dot {
    background: var(--ok);
    border-color: var(--ok);
    color: var(--bg);
  }
  .sib-in_progress .dot,
  .sib-parked .dot {
    border-color: var(--ink);
  }
  .sib-current {
    background: var(--ink);
    color: var(--bg);
    border-color: var(--ink);
    font-weight: 600;
  }
  .sib-current .dot {
    border-color: var(--bg);
  }
  .lbl {
    max-width: 24ch;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* Énoncé et réponse côte à côte, sur toute la largeur ; chacun garde sa hauteur naturelle (pas de boîte à défilement). */
  .work {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 20px;
    align-items: start;
  }
  .ticket {
    background: var(--plane);
    border-radius: 10px;
    padding: 20px 22px;
  }
  .ticket .prose,
  .ticket .brief {
    max-width: 78ch;
  }
  .statement {
    font-size: 16.5px;
    line-height: 1.65;
  }
  .ticket :global(pre) {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .ticket :global(h2) {
    margin-top: 0;
  }
  .statement :global(h3) {
    margin-top: 18px;
  }
  .brief {
    background: var(--bg);
    border: 1px solid var(--line);
    border-left: 6px solid var(--yel);
    border-radius: 8px;
    padding: 10px 16px;
    margin-bottom: 16px;
  }
  .brief summary {
    cursor: pointer;
    font-weight: 600;
    padding: 2px 0;
  }
  .brief[open] summary {
    margin-bottom: 6px;
  }
  .brief :global(ul) {
    margin: 0 0 8px;
    padding-left: 20px;
  }
  .brief :global(p) {
    margin: 0 0 6px;
  }
  .tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    background: var(--plane);
    border-radius: 10px;
    margin-bottom: 12px;
  }
  .tabs button {
    font: 600 15px var(--sans);
    color: inherit;
    background: transparent;
    border: 0;
    border-radius: 8px;
    min-height: 40px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .tabs button[aria-selected='true'] {
    background: var(--bg);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
  }
  .count {
    font-size: 12px;
    padding: 1px 8px;
    border-radius: 99px;
    background: var(--kobg);
  }
  .count.all {
    background: var(--okbg);
  }
  .work.tabbed[data-tab='enonce'] .answer,
  .work.tabbed[data-tab='reponse'] .ticket {
    display: none;
  }
  .to-answer {
    width: 100%;
    justify-content: center;
    margin-top: 12px;
  }
  .send {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  kbd {
    font: 600 12px var(--mono);
    border: 1px solid var(--line);
    border-bottom-width: 2px;
    border-radius: 4px;
    padding: 0 5px;
  }
  @media (max-width: 900px) {
    .kbd {
      display: none;
    }
  }
  .planned {
    margin-top: 16px;
  }
  .planned h2 {
    font-size: 18px;
    margin-bottom: 8px;
  }
  .planned ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .planned li {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    padding: 10px 14px;
    border: 1px dashed var(--line);
    border-radius: 8px;
  }
  .o {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid var(--soft);
  }
  .o.hid {
    border-style: dotted;
  }
  .results-anchor {
    scroll-margin-top: 70px;
  }
  .editor {
    border: 1px solid var(--line);
    border-radius: 10px;
    overflow: hidden;
  }
  .edhead {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 12px;
    background: var(--plane);
    font-size: 14px;
  }
  .edfoot {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border-top: 1px solid var(--line);
  }
  .mono {
    font-family: var(--mono);
  }
  .win {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 16px;
    align-items: center;
    background: var(--okbg);
    border-radius: 10px;
    padding: 18px;
    margin-bottom: 16px;
  }
  .check {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--ok);
    color: var(--bg);
    display: grid;
    place-items: center;
    font-weight: 700;
  }
  .solution,
  .why {
    margin-top: 24px;
  }
  .win {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .hints {
    border-top: 1px solid var(--line);
    margin-top: 14px;
    padding-top: 12px;
  }
  .hints ol {
    padding-left: 20px;
  }
  .why .q {
    font-weight: 600;
    font-size: 17px;
  }
  .why .answer {
    white-space: pre-wrap;
    background: var(--plane);
    border-radius: 8px;
    padding: 10px 14px;
  }
  .why textarea {
    margin-bottom: 10px;
  }
  .plain {
    white-space: pre-wrap;
    font-family: var(--mono);
  }
  .crumb a {
    color: inherit;
  }
  @media (max-width: 600px) {
    .win {
      grid-template-columns: auto minmax(0, 1fr);
    }
    .win .btn {
      grid-column: 1 / -1;
    }
  }
  .solution pre {
    background: var(--code);
    padding: 14px;
    border-radius: 8px;
    overflow-x: auto;
  }
  @media (max-width: 900px) {
    .work {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
