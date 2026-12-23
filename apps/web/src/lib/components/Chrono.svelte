<script lang="ts">
  // Chrono d'entretien : purement indicatif, il ne bloque rien et n'est pas enregistré.
  import { onDestroy } from 'svelte';

  let { minutes }: { minutes: number | null } = $props();
  let start = $state<number | null>(null);
  let now = $state(Date.now());
  let timer: ReturnType<typeof setInterval> | null = null;

  const elapsed = $derived(start === null ? 0 : Math.max(0, Math.floor((now - start) / 1000)));
  const over = $derived(minutes !== null && elapsed > minutes * 60);
  const label = $derived(`${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`);

  function toggle() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      start = null;
      return;
    }
    start = Date.now();
    now = start;
    timer = setInterval(() => (now = Date.now()), 1000);
  }

  onDestroy(() => {
    if (timer) clearInterval(timer);
  });
</script>

<div class="chrono" class:over>
  <button type="button" class="btn ghost" onclick={toggle} aria-pressed={start !== null}>
    {start === null ? 'Démarrer le chrono' : 'Arrêter'}
  </button>
  {#if start !== null}
    <span class="time mono" role="timer" aria-live="off">{label}</span>
    {#if minutes}<span class="small muted">{over ? `au-delà des ${minutes} min d'un entretien` : `objectif : ${minutes} min`}</span>{/if}
  {:else}
    <span class="small muted">Comme en entretien : reformule, cherche les cas limites, annonce le coût, puis code.</span>
  {/if}
</div>

<style>
  .chrono {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    margin: 12px 0;
  }
  .time {
    font-size: 1.2rem;
    font-weight: 700;
  }
  .over .time {
    color: var(--ko);
  }
</style>
