<script lang="ts">
  import MasteryMark from '#lib/components/MasteryMark.svelte';
  import { PHASE } from '#lib/phases.ts';
  let { data } = $props();
  const STATE: Record<string, string> = { not_started: 'À faire', in_progress: 'En cours', parked: 'De côté', succeeded: 'Réussi' };
  const notionHref = (id: string) => `/referentiel/${id.replace('.', '/')}`;
  const st = $derived(data.step);
  // Questions « Vérifie-toi » déjà ouvertes (sur cette page seulement : rien n'est enregistré).
  let opened = $state<Set<number>>(new Set());
  const reveal = (i: number, open: boolean) => {
    const next = new Set(opened);
    if (open) next.add(i);
    else next.delete(i);
    opened = next;
  };
</script>

<svelte:head><title>Étape {st.number} · {st.title} · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane">
  <a href="/parcours">Parcours</a> › <a href="/parcours/{data.season.slug}">Saison {data.season.number} · {data.season.title}</a> › Étape {st.number}
</nav>
<header class="head">
  <p class="kicker">Étape {st.number} · {data.season.app}</p>
  <h1>{st.title}</h1>
  <div class="prose lead">{@html st.summaryHtml}</div>
</header>

<ol class="path" aria-label="Déroulé de l'étape">
  <li class:done={data.read}>
    <a href="#cours"
      ><span class="n" aria-hidden="true">{data.read ? '✓' : '1'}</span><span
        ><b>Le cours</b><small>≈ {st.lessonMinutes} min · {data.read ? 'lu' : 'à lire'}</small></span
      ></a
    >
  </li>
  <li class:done={data.read && opened.size === st.checks.length}>
    <a href="#verifie"
      ><span class="n" aria-hidden="true">2</span><span><b>Vérifie-toi</b><small>{st.checks.length} question{st.checks.length > 1 ? 's' : ''}</small></span></a
    >
  </li>
  <li class:done={data.complete}>
    <a href="#challenges"
      ><span class="n" aria-hidden="true">{data.complete ? '✓' : '3'}</span><span
        ><b>Les challenges</b><small>{data.done}/{data.exercises.length} réussi{data.done > 1 ? 's' : ''}</small></span
      ></a
    >
  </li>
  <li class:done={data.complete}>
    <a href="#retenir"
      ><span class="n" aria-hidden="true">4</span><span><b>À retenir</b><small>{data.complete ? 'disponible' : 'après les challenges'}</small></span></a
    >
  </li>
</ol>

{#if data.before && !data.read}
  <div class="panel plane gate" role="status">
    <b>Avant « {data.before.title} » : le cours de l'étape.</b>
    Il contient ce qu'il faut savoir pour résoudre le challenge. Lis-le, vérifie-toi, puis lance-toi.
  </div>
{/if}

<div class="layout">
  <div class="main">
    {#if data.warmup.length > 0}
      <section class="panel warm" aria-labelledby="rappel-titre">
        <h2 id="rappel-titre">Rappel express</h2>
        <p class="small muted">
          Avant le nouveau cours, {data.warmup.length > 1 ? 'deux questions' : 'une question'} sur ce que tu as déjà vu. Réponds de tête avant d'ouvrir : retrouver
          un souvenir le renforce.
        </p>
        <ol class="checks">
          {#each data.warmup as w, i (i)}
            <li>
              <details class="check">
                <summary>
                  <span class="q">{@html w.questionHtml}<small class="from"><a href={w.href}>{w.from}</a></small></span>
                  <span class="show" aria-hidden="true">Voir la réponse</span>
                </summary>
                <div class="prose a">{@html w.answerHtml}</div>
              </details>
            </li>
          {/each}
        </ol>
      </section>
    {/if}
    <section class="panel" aria-labelledby="objectifs">
      <h2 id="objectifs">Objectifs</h2>
      <p class="small muted">À la fin de cette étape, tu sauras :</p>
      <ul class="obj">
        {#each st.objectivesHtml as o, i (i)}<li>{@html o}</li>{/each}
      </ul>
      {#if st.notions.length > 0}
        <p class="small notions">
          <b>Notions :</b>
          {#each st.notions as n, i (n.id)}{#if i > 0}{', '}{/if}<MasteryMark state={n.state} label={n.label} /> <a href={notionHref(n.id)}>{n.title}</a>{/each}
        </p>
      {/if}
    </section>

    {#if st.ticket}
      <div class="tk">
        <span class="mono id">{st.ticket.id}</span>
        <div class="prose">{@html st.ticket.textHtml}</div>
      </div>
    {/if}
    {#if st.contextHtml}
      <details class="ctx">
        <summary>Contexte métier (2 minutes)</summary>
        <div class="prose">{@html st.contextHtml}</div>
      </details>
    {/if}

    <article class="panel lesson" id="cours" aria-labelledby="cours-titre">
      <div class="lesson-head">
        <h2 id="cours-titre">Le cours</h2>
        <span class="small muted">≈ {st.lessonMinutes} min de lecture</span>
      </div>
      {#if st.outline.length > 1}
        <details class="toc-inline">
          <summary>Sommaire ({st.outline.length} parties)</summary>
          <ol>
            {#each st.outline as o (o.id)}<li><a href="#{o.id}">{o.title}</a></li>{/each}
          </ol>
        </details>
      {/if}
      <div class="prose">{@html st.lessonHtml}</div>
    </article>

    <section class="panel" id="verifie" aria-labelledby="verifie-titre">
      <div class="lesson-head">
        <h2 id="verifie-titre">Vérifie-toi</h2>
        <span class="small muted" aria-live="polite">Réponses vues : {opened.size}/{st.checks.length}</span>
      </div>
      <p class="small muted">
        Réponds de tête, ou à voix haute, avant d'ouvrir : chercher la réponse fixe mieux le cours que la relire. Ces questions portent sur le cours, pas sur
        les challenges.
      </p>
      <ol class="checks">
        {#each st.checks as c, i (i)}
          <li>
            <details class="check" ontoggle={(e) => reveal(i, (e.currentTarget as HTMLDetailsElement).open)}>
              <summary>
                <span class="q">{@html c.questionHtml}</span>
                <span class="show" aria-hidden="true">{opened.has(i) ? 'Masquer' : 'Voir la réponse'}</span>
              </summary>
              <div class="prose a">{@html c.answerHtml}</div>
            </details>
          </li>
        {/each}
      </ol>
    </section>

    <div class="panel cta" class:read={data.read}>
      {#if !data.read}
        <div>
          <b>Tu as lu le cours et répondu aux questions ?</b>
          <p class="small muted">Les challenges de l'étape s'ouvrent ensuite, du plus guidé au plus libre.</p>
        </div>
        <form method="POST" action="?/lu">
          {#if data.before}<input type="hidden" name="avant" value={data.before.slug} />{/if}
          <button class="btn go" type="submit"
            >{data.before ? `J'ai lu le cours : ouvrir « ${data.before.title} »` : "J'ai lu le cours : place aux challenges"}</button
          >
        </form>
      {:else if data.todo}
        <div>
          <b>Cours lu.</b>
          <p class="small muted">Prochain challenge de l'étape : « {data.todo.title} ».</p>
        </div>
        <a class="btn go" href="/exercices/{data.todo.slug}">Continuer</a>
      {:else}
        <div>
          <b>Étape terminée.</b>
          <p class="small muted">Relis le bilan ci-dessous, puis passe à la suite.</p>
        </div>
        {#if data.next}<a class="btn go" href="/parcours/{data.season.slug}/{data.next.slug}">Étape suivante</a>{:else}<a
            class="btn go"
            href="/parcours/{data.season.slug}">Retour à la saison</a
          >{/if}
      {/if}
    </div>

    <section class="panel" id="challenges" aria-labelledby="challenges-titre">
      <div class="lesson-head">
        <h2 id="challenges-titre">Les challenges</h2>
        <span class="small muted">{data.done}/{data.exercises.length} réussi{data.done > 1 ? 's' : ''}</span>
      </div>
      <p class="small muted">Dans l'ordre : de l'exemple commenté au ticket, chaque palier t'accompagne un peu moins.</p>
      <ol class="ex">
        {#each data.exercises as e (e.slug)}
          <li>
            <a href="/exercices/{e.slug}">
              <span class="st st-{e.state}" aria-hidden="true">{e.state === 'succeeded' ? '✓' : e.state === 'not_started' ? '' : '•'}</span>
              <span class="t"><span class="phase">{PHASE[e.scaffold]?.label}</span><span class="tt">{e.title}</span></span>
              <span class="meta small muted">{PHASE[e.scaffold]?.hint} · {e.typeLabel}{e.estimatedMinutes ? ` · ≈ ${e.estimatedMinutes} min` : ''}</span>
              <span class="small state">{STATE[e.state]}</span>
            </a>
          </li>
        {/each}
      </ol>
    </section>

    <section class="panel" id="retenir" aria-labelledby="retenir-titre">
      <h2 id="retenir-titre">À retenir</h2>
      {#if data.complete}
        <ul class="obj">
          {#each st.recapHtml as r, i (i)}<li>{@html r}</li>{/each}
        </ul>
        <p class="small muted">Ces notions reviendront dans tes révisions : c'est en les retrouvant plus tard que tu les gardes.</p>
      {:else}
        <p class="muted">Le bilan de l'étape s'affiche quand ses challenges sont réussis : essaie d'abord de le formuler toi-même.</p>
      {/if}
    </section>

    <nav class="steps" aria-label="Étapes de la saison">
      {#if data.prev}<a class="btn" href="/parcours/{data.season.slug}/{data.prev.slug}">← Étape {data.prev.number} · {data.prev.title}</a>{:else}<span
        ></span>{/if}
      {#if data.next}<a class="btn" href="/parcours/{data.season.slug}/{data.next.slug}">Étape {data.next.number} · {data.next.title} →</a>{:else}<a
          class="btn"
          href="/parcours/{data.season.slug}">Retour à la saison</a
        >{/if}
    </nav>
  </div>

  <aside class="toc" aria-label="Sommaire de l'étape">
    <p class="toc-title">Sur cette page</p>
    <ol>
      <li><a href="#objectifs">Objectifs</a></li>
      <li>
        <a href="#cours">Le cours</a>
        {#if st.outline.length > 0}<ol>
            {#each st.outline as o (o.id)}<li><a href="#{o.id}">{o.title}</a></li>{/each}
          </ol>{/if}
      </li>
      <li><a href="#verifie">Vérifie-toi</a></li>
      <li><a href="#challenges">Les challenges</a></li>
      <li><a href="#retenir">À retenir</a></li>
    </ol>
    {#if data.read && data.todo}<a class="btn go small-btn" href="/exercices/{data.todo.slug}">Continuer</a>{/if}
  </aside>
</div>

<style>
  .crumb {
    font-size: 14px;
    color: var(--soft);
    margin-bottom: 8px;
  }
  .crumb a {
    color: inherit;
  }
  .kicker {
    margin: 0 0 4px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--soft);
  }
  .head h1 {
    margin: 0 0 6px;
  }
  .lead :global(p) {
    margin: 0 0 8px;
  }
  .path {
    list-style: none;
    margin: 8px 0 18px;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
  }
  .path a {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    gap: 8px;
    align-items: center;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: 8px;
    text-decoration: none;
    height: 100%;
  }
  .path a:hover {
    border-color: var(--ink);
  }
  .path small {
    display: block;
    color: var(--soft);
    font-size: 12px;
  }
  .path b {
    font-size: 14px;
  }
  .path .n {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid var(--line);
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 700;
  }
  .path .done .n {
    background: var(--ok);
    border-color: var(--ok);
    color: var(--bg);
  }
  .gate {
    margin-bottom: 16px;
    border-left: 6px solid var(--yel);
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 220px;
    gap: 24px;
    align-items: start;
  }
  .main > :global(* + *) {
    margin-top: 16px;
  }
  .toc {
    position: sticky;
    top: 16px;
    font-size: 14px;
  }
  .toc-title {
    margin: 0 0 6px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--soft);
  }
  .toc ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  .toc ol ol {
    margin: 4px 0 4px 10px;
    padding-left: 10px;
    border-left: 2px solid var(--line);
  }
  .toc a {
    text-decoration: none;
    color: var(--soft);
  }
  .toc a:hover {
    color: var(--ink);
    text-decoration: underline;
  }
  .small-btn {
    margin-top: 14px;
    width: 100%;
    justify-content: center;
  }
  .toc-inline {
    display: none;
    margin-bottom: 8px;
  }
  @media (max-width: 1100px) {
    .layout {
      grid-template-columns: minmax(0, 1fr);
    }
    .toc {
      display: none;
    }
    .toc-inline {
      display: block;
    }
    .toc-inline ol {
      margin: 6px 0 0;
      padding-left: 20px;
    }
  }
  @media (max-width: 700px) {
    .path {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .obj {
    margin: 0;
    padding-left: 20px;
    display: grid;
    gap: 4px;
  }
  .notions {
    margin: 12px 0 0;
  }
  .notions a {
    color: inherit;
  }
  .tk {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    background: var(--plane);
    border-radius: 8px;
    padding: 10px 14px;
  }
  .tk .id {
    font-weight: 700;
  }
  .tk :global(p) {
    margin: 0;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
  .lesson-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    flex-wrap: wrap;
  }
  .lesson :global(:is(h2, h3)[id]) {
    scroll-margin-top: 70px;
  }
  .lesson .prose :global(h2) {
    font-size: 18px;
    margin: 22px 0 6px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
  }
  .lesson .prose :global(h2:first-child) {
    margin-top: 4px;
    padding-top: 0;
    border-top: 0;
  }
  .lesson .prose {
    font-size: 16.5px;
    line-height: 1.65;
  }
  .lesson .prose :global(li + li) {
    margin-top: 4px;
  }
  .lesson .prose :global(code) {
    background: var(--code);
    border-radius: 4px;
    padding: 0 4px;
  }
  .lesson .prose :global(pre code) {
    background: none;
    padding: 0;
  }
  .lesson .prose :global(pre) {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  section[id],
  article[id] {
    scroll-margin-top: 70px;
  }
  .checks {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
    counter-reset: q;
  }
  .check {
    border: 1px solid var(--line);
    border-radius: 8px;
  }
  .check summary {
    list-style: none;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
    align-items: center;
    padding: 12px 14px;
    font-weight: 600;
  }
  .check summary::-webkit-details-marker {
    display: none;
  }
  .check .show {
    font-size: 13px;
    font-weight: 600;
    border: 1px solid var(--line);
    border-radius: 99px;
    padding: 3px 10px;
    white-space: nowrap;
  }
  .check summary:hover .show {
    border-color: var(--ink);
  }
  .check[open] {
    border-color: var(--ink);
  }
  .check .a {
    margin: 0 14px 12px;
    padding: 10px 12px;
    background: var(--okbg);
    border-radius: 6px;
  }
  .check .a :global(p) {
    margin: 0;
  }
  .check .q :global(code) {
    font-weight: 400;
  }
  .check .from {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    font-weight: 400;
    color: var(--soft);
  }
  .check .from a {
    color: inherit;
  }
  .warm {
    border-left: 6px solid var(--plane2);
  }
  .cta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px 20px;
    flex-wrap: wrap;
    border-left: 6px solid var(--yel);
  }
  .cta p {
    margin: 2px 0 0;
  }
  .cta.read {
    border-left-color: var(--ok);
  }
  .ex {
    list-style: none;
    padding: 0;
    margin: 10px 0 0;
    display: grid;
    gap: 6px;
  }
  .ex a {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr) auto;
    grid-template-areas: 'st t state' '. meta meta';
    gap: 2px 10px;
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
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0 8px;
  }
  .tt {
    font-weight: 600;
  }
  .phase {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--soft);
  }
  .meta {
    grid-area: meta;
  }
  .state {
    grid-area: state;
  }
  .steps {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .mono {
    font-family: var(--mono);
  }
</style>
