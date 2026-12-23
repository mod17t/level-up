<script lang="ts">
  let { data, form } = $props();
</script>

<svelte:head><title>Créer ton compte · Level Up</title></svelte:head>

<h1>Bienvenue</h1>
<p class="lead">Crée ton compte. Il sera le seul : les inscriptions se ferment ensuite.</p>

<form method="POST" class="stack">
  {#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
  {#if data.tokenRequired}
    <div>
      <label for="token">Jeton de création</label>
      <input id="token" name="token" type="password" autocomplete="off" required />
      <p class="small muted">La valeur de la variable SETUP_TOKEN définie sur Vercel.</p>
    </div>
  {/if}
  <div>
    <label for="email">E-mail</label>
    <input id="email" name="email" type="email" autocomplete="email" required defaultValue={form?.email ?? ''} />
  </div>
  <div>
    <label for="password">Mot de passe</label>
    <input id="password" name="password" type="password" autocomplete="new-password" minlength="12" required />
    <p class="small muted">Au moins 12 caractères. Une phrase de passe est idéale.</p>
  </div>
  <button class="btn go" type="submit">Créer mon compte</button>
</form>

<style>
  .stack {
    display: grid;
    gap: 16px;
  }
  p.small {
    margin: 6px 0 0;
  }
</style>
