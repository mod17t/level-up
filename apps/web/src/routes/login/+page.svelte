<script lang="ts">
  import { onMount } from 'svelte';
  import { browserSupportsWebAuthn, startAuthentication } from '@simplewebauthn/browser';
  let { form } = $props();
  let passkeySupported = $state(false);
  let passkeyPending = $state(false);
  let passkeyError = $state<string | null>(null);

  onMount(() => {
    passkeySupported = browserSupportsWebAuthn();
  });

  async function post(path: string, body: unknown) {
    const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message ?? data?.error ?? 'La connexion a échoué.');
    return data;
  }

  async function withPasskey() {
    passkeyPending = true;
    passkeyError = null;
    try {
      const options = await post('/login/passkey/options', {});
      const response = await startAuthentication({ optionsJSON: options });
      await post('/login/passkey/verify', { response });
      location.assign('/');
    } catch (e) {
      const name = (e as Error)?.name;
      passkeyError =
        name === 'NotAllowedError' || name === 'AbortError' ? 'Connexion par clé d’accès annulée.' : ((e as Error)?.message ?? 'La connexion a échoué.');
    } finally {
      passkeyPending = false;
    }
  }
</script>

<svelte:head><title>Connexion · Level Up</title></svelte:head>

<h1>Level Up</h1>
<p class="lead">Connecte-toi pour reprendre là où tu en étais.</p>

<form method="POST" class="stack">
  {#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
  <div>
    <label for="email">E-mail</label>
    <input id="email" name="email" type="email" autocomplete="username webauthn" required defaultValue={form?.email ?? ''} />
  </div>
  <div>
    <label for="password">Mot de passe</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required />
  </div>
  <button class="btn go" type="submit">Se connecter</button>
</form>

{#if passkeySupported}
  <div class="alt">
    <span class="small muted">ou</span>
    {#if passkeyError}<p class="error" role="alert">{passkeyError}</p>{/if}
    <button class="btn" type="button" onclick={withPasskey} disabled={passkeyPending}>
      {passkeyPending ? 'En attente de ta clé d’accès…' : 'Se connecter avec une clé d’accès'}
    </button>
  </div>
{/if}

<style>
  .stack {
    display: grid;
    gap: 16px;
  }
  .alt {
    display: grid;
    gap: 10px;
    margin-top: 18px;
    justify-items: stretch;
    text-align: center;
  }
</style>
