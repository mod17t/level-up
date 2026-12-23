<script lang="ts">
  import type { GradeResult } from '@level-up/content';

  let { result }: { result: GradeResult } = $props();
  const passed = $derived(result.checks.filter((c) => c.passed).length);
</script>

<section class="results" role="status" aria-live="polite">
  {#if result.verdict}
    <!-- Verdict en tête, à la manière des sites d'entraînement : ce qui a arrêté le code, et comment s'y prendre. -->
    <div class="verdict" role="alert">
      <b>{result.verdict.title}</b>
      <p>{result.verdict.advice}</p>
    </div>
  {/if}
  {#if result.error}
    <h2>Pas de résultat</h2>
    <div class="t ko">
      <span class="ico" aria-hidden="true">✕</span>
      <div>
        <b>Ton code n'a pas pu être vérifié</b>
        <p>{result.error}</p>
      </div>
    </div>
  {:else}
    {#if result.notice || result.hiddenNotice}
      <div class="notice" role="note">
        <b>Vérification interrompue</b>
        {#if result.notice}<p>{result.notice}</p>{/if}
        {#if result.hiddenNotice}<p>{result.hiddenNotice}</p>{/if}
      </div>
    {/if}
    <h2>Résultat : {passed} vérification{passed > 1 ? 's' : ''} sur {result.checks.length} réussie{passed > 1 ? 's' : ''}</h2>
    <progress class:all={passed === result.checks.length} value={passed} max={Math.max(1, result.checks.length)} aria-hidden="true"></progress>
    {#if passed < result.checks.length}<p class="small muted next">
        Commence par la première vérification en rouge et lis son message : il dit ce qui est attendu.
      </p>{/if}
  {/if}
  {#if result.warnings?.length}
    <!-- Avertissements du compilateur : le code compile, mais gcc y voit quelque chose de suspect. -->
    <div class="notice" role="note">
      <b>Avertissement{result.warnings.length > 1 ? 's' : ''} du compilateur</b>
      {#each result.warnings as warning (warning)}<p>{warning}</p>{/each}
    </div>
  {/if}
  {#each result.checks as check (check.id)}
    <div class="t" class:ok={check.passed} class:ko={!check.passed}>
      <span class="ico" aria-hidden="true">{check.passed ? '✓' : '✕'}</span>
      <div>
        <b>{check.label}</b>
        {#if check.hidden}<span class="tag hidden">caché</span>{/if}
        {#if check.interrupted === 'stopped'}<span class="tag stop">arrêté ici</span>{:else if check.interrupted === 'not-run'}<span class="tag stop"
            >non exécuté</span
          >{/if}
        <span class="sr">{check.passed ? 'réussi' : 'échoué'}</span>
        {#if !check.passed && check.message}<p class="msg">{check.message}</p>{/if}
        {#if !check.passed && check.table && (check.table.missingRows || check.table.extraRows)}
          <div class="scroll">
            <table>
              <thead
                ><tr
                  ><th></th>{#each check.table.columns as c (c)}<th>{c}</th>{/each}</tr
                ></thead
              >
              <tbody>
                {#each check.table.missingRows ?? [] as row, i (i)}
                  <tr class="miss"
                    ><td>manque</td>{#each row as v, j (j)}<td>{v ?? 'NULL'}</td>{/each}</tr
                  >
                {/each}
                {#each check.table.extraRows ?? [] as row, i (i)}
                  <tr class="extra"
                    ><td>en trop</td>{#each row as v, j (j)}<td>{v ?? 'NULL'}</td>{/each}</tr
                  >
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
        {#if !check.passed && check.comparison}
          <div class="cmp">
            {#if check.comparison.kind === 'text'}
              <figure>
                <figcaption>Ton code renvoie</figcaption>
                <pre>{check.comparison.actual}</pre>
              </figure>
              <figure>
                <figcaption>Attendu</figcaption>
                <pre>{check.comparison.expected}</pre>
              </figure>
              {#if check.comparison.partial}<p class="small muted full">Extrait : seules les parties qui diffèrent sont montrées.</p>{/if}
            {:else}
              {#each [{ title: 'Ta requête renvoie', set: check.comparison.actual }, { title: 'Résultat attendu', set: check.comparison.expected }] as side (side.title)}
                <figure>
                  <figcaption>{side.title} ({side.set.rows.length} ligne{side.set.rows.length > 1 ? 's' : ''})</figcaption>
                  <div class="scroll">
                    <table>
                      <thead
                        ><tr
                          >{#each side.set.columns as c, j (j)}<th>{c}</th>{/each}</tr
                        ></thead
                      >
                      <tbody
                        >{#each side.set.rows as row, i (i)}<tr
                            >{#each row as v, j (j)}<td>{v ?? 'NULL'}</td>{/each}</tr
                          >{/each}</tbody
                      >
                    </table>
                  </div>
                </figure>
              {/each}
            {/if}
          </div>
        {/if}
        {#if check.printed}
          <!-- Ce que ton propre code a affiché pendant ce test (tests visibles seulement). -->
          <details class="printed" open={!check.passed}>
            <summary>Ce que ton code a affiché pendant ce test</summary>
            <pre>{check.printed}</pre>
            {#if check.printed.length >= 4000}<p class="small muted">Affichage tronqué aux 4 000 premiers caractères.</p>{/if}
          </details>
        {/if}
      </div>
    </div>
  {/each}
  {#if result.preview && result.preview.columns.length > 0 && !result.checks.some((c) => c.comparison?.kind === 'table')}
    <details>
      <summary>Ce que renvoie ta requête sur le premier jeu ({result.preview.rows.length} ligne{result.preview.rows.length > 1 ? 's' : ''})</summary>
      <div class="scroll">
        <table>
          <thead
            ><tr
              >{#each result.preview.columns as c (c)}<th>{c}</th>{/each}</tr
            ></thead
          >
          <tbody
            >{#each result.preview.rows as row, i (i)}<tr
                >{#each row as v, j (j)}<td>{v ?? 'NULL'}</td>{/each}</tr
              >{/each}</tbody
          >
        </table>
      </div>
    </details>
  {/if}
  <p class="small muted">Corrigé en {(result.durationMs / 1000).toFixed(1)} s.</p>
</section>

<style>
  .results {
    margin-top: 16px;
  }
  .results h2 {
    font-size: 18px;
    margin-bottom: 8px;
  }
  .results progress {
    display: block;
    margin: 0 0 12px;
    height: 8px;
  }
  progress.all::-webkit-progress-value {
    background: var(--ok);
  }
  progress.all::-moz-progress-bar {
    background: var(--ok);
  }
  .next {
    margin: -4px 0 12px;
  }
  .t {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    gap: 10px;
    padding: 12px 14px;
    border-radius: 8px;
    margin-bottom: 8px;
  }
  .t.ok {
    background: var(--okbg);
  }
  .t.ko {
    background: var(--kobg);
  }
  .ico {
    font-weight: 700;
    line-height: 1.5;
  }
  .ok .ico {
    color: var(--ok);
  }
  .ko .ico {
    color: var(--ko);
  }
  .msg {
    margin: 4px 0 0;
    white-space: pre-wrap;
    font-size: 15px;
  }
  .t p {
    margin: 4px 0 0;
  }
  .hidden,
  .stop {
    margin-left: 8px;
    font-size: 12px;
    padding: 1px 8px;
  }
  .notice {
    border-left: 4px solid var(--ko);
    background: var(--kobg);
    border-radius: 8px;
    padding: 12px 14px;
    margin-bottom: 12px;
  }
  .notice p {
    margin: 4px 0 0;
    white-space: pre-wrap;
  }
  .sr {
    position: absolute;
    left: -9999px;
  }
  .verdict {
    border-left: 4px solid var(--ko);
    background: var(--kobg);
    border-radius: 8px;
    padding: 12px 14px;
    margin-bottom: 12px;
  }
  .verdict b {
    font-size: 17px;
    color: var(--ko);
  }
  .verdict p {
    margin: 6px 0 0;
  }
  .printed {
    margin-top: 8px;
  }
  .printed summary {
    cursor: pointer;
    font-size: 14px;
  }
  .printed pre {
    margin: 6px 0 0;
    padding: 8px 10px;
    border-radius: 6px;
    background: var(--code);
    border: 1px solid var(--line);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-height: 320px;
    overflow: auto;
    font-size: 13px;
  }
  table {
    margin-top: 10px;
  }
  tr.miss td {
    background: var(--kobg);
  }
  tr.extra td {
    text-decoration: line-through;
    color: var(--soft);
  }
  td:first-child {
    font-family: var(--sans);
    color: var(--soft);
  }
  details {
    margin: 12px 0;
  }
  .cmp {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    gap: 10px;
    margin-top: 10px;
  }
  .cmp figure {
    margin: 0;
    background: var(--bg);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 8px 10px;
  }
  .cmp figcaption {
    font-size: 13px;
    font-weight: 600;
    color: var(--soft);
    margin-bottom: 4px;
  }
  .cmp pre {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: 13px;
  }
  .cmp table {
    margin-top: 0;
  }
  .cmp .full {
    grid-column: 1 / -1;
    margin: 0;
  }
  summary {
    cursor: pointer;
    font-weight: 600;
  }
</style>
