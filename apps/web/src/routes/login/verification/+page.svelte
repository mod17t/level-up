<script lang="ts">
  let { form } = $props();
</script>

<svelte:head><title>Vérification · Level Up</title></svelte:head>

<h1>Vérification</h1>
<p class="lead">Saisis le code à 6 chiffres de ton application d'authentification, ou un code de secours.</p>

{#if form?.restart}
  <p class="error" role="alert">{form.error}</p>
  <a class="btn go" href="/login">Revenir à la connexion</a>
{:else}
  <form method="POST" class="stack">
    {#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
    <div>
      <label for="code">Code</label>
      <input
        id="code"
        name="code"
        type="text"
        inputmode="text"
        autocomplete="one-time-code"
        autocapitalize="characters"
        spellcheck="false"
        maxlength="20"
        required
      />
    </div>
    <button class="btn go" type="submit">Vérifier</button>
  </form>
  <p class="small muted">Plus accès à ton téléphone ? Un code de secours (format ABCDE-FGHIJ) fonctionne une seule fois.</p>
{/if}

<style>
  .stack {
    display: grid;
    gap: 16px;
  }
</style>
