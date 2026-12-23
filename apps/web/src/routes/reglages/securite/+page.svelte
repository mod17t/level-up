<script lang="ts">
  import { onMount } from 'svelte';
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  import { browserSupportsWebAuthn, startRegistration } from '@simplewebauthn/browser';
  let { data, form } = $props();

  const day = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  let supported = $state(false);
  let adding = $state(false);
  let keyPassword = $state('');
  let keyName = $state('');
  let keyError = $state<string | null>(null);
  let keyAdded = $state<string | null>(null);

  onMount(() => {
    supported = browserSupportsWebAuthn();
  });

  async function post(path: string, body: unknown) {
    const res = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json?.message ?? 'L’opération a échoué.');
    return json;
  }

  async function addPasskey(event: SubmitEvent) {
    event.preventDefault();
    adding = true;
    keyError = null;
    keyAdded = null;
    try {
      const options = await post('/reglages/securite/passkey/options', { password: keyPassword });
      const response = await startRegistration({ optionsJSON: options });
      const result = await post('/reglages/securite/passkey/verify', { response, name: keyName });
      keyAdded = result.name;
      keyPassword = '';
      keyName = '';
      await invalidateAll();
    } catch (e) {
      const name = (e as Error)?.name;
      keyError =
        name === 'NotAllowedError' || name === 'AbortError'
          ? 'Ajout annulé.'
          : name === 'InvalidStateError'
            ? 'Cet appareil a déjà une clé d’accès pour ce compte.'
            : ((e as Error)?.message ?? 'L’ajout a échoué.');
    } finally {
      adding = false;
    }
  }
</script>

<svelte:head><title>Sécurité · Réglages · Level Up</title></svelte:head>

<nav class="crumb" aria-label="Fil d'Ariane"><a href="/reglages">Réglages</a> › Sécurité</nav>
<h1>Sécurité</h1>
<p class="lead">
  Protège ton compte au-delà du mot de passe : un code à usage unique demandé à chaque connexion, et des clés d'accès pour te connecter sans mot de passe.
</p>

{#if form && 'recoveryCodes' in form && form.recoveryCodes}
  <section class="panel codes" aria-labelledby="secours">
    <h2 id="secours">Tes codes de secours</h2>
    <p>
      <b>Note-les maintenant, ils ne seront plus affichés.</b> Chacun remplace une fois le code de ton application, si tu perds ton téléphone. Range-les hors de ce
      navigateur (gestionnaire de mots de passe, papier).
    </p>
    <ul class="grid">
      {#each form.recoveryCodes as c (c)}<li><code>{c}</code></li>{/each}
    </ul>
  </section>
{/if}

<section class="panel" aria-labelledby="totp">
  <h2 id="totp">Double authentification</h2>
  {#if form && 'totpError' in form && form.totpError}<p class="error" role="alert">{form.totpError}</p>{/if}
  {#if data.totp.enabled}
    <p>État : <b>active</b>. Chaque connexion par mot de passe demande aussi un code. Codes de secours restants : <b>{data.totp.recoveryLeft}</b>.</p>
    <div class="forms">
      <form method="POST" action="?/recoveryRegenerate" use:enhance class="inline">
        <label for="code-regen">Code actuel</label>
        <input id="code-regen" name="code" autocomplete="one-time-code" maxlength="20" required />
        <button class="btn" type="submit">Nouveaux codes de secours</button>
      </form>
      <form method="POST" action="?/totpDisable" use:enhance class="inline">
        <label for="code-off">Code actuel</label>
        <input id="code-off" name="code" autocomplete="one-time-code" maxlength="20" required />
        <button class="btn ghost" type="submit">Désactiver</button>
      </form>
    </div>
  {:else if data.totp.setup}
    <ol class="steps">
      <li>
        Ouvre ton application d'authentification (Aegis, 2FAS, Google Authenticator, le gestionnaire de mots de passe de ton téléphone…) et scanne ce QR code.
      </li>
      <li>
        <img class="qr" src={data.totp.setup.qr} alt="QR code à scanner avec ton application d'authentification" width="200" height="200" />
        <p class="small">Pas de caméra ? Saisis cette clé : <code class="secret">{data.totp.setup.secret}</code></p>
      </li>
      <li>
        <form method="POST" action="?/totpConfirm" use:enhance class="inline">
          <label for="code-on">Code à 6 chiffres affiché par l'application</label>
          <input id="code-on" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required />
          <button class="btn go" type="submit">Activer</button>
        </form>
      </li>
    </ol>
    <form method="POST" action="?/totpCancel" use:enhance><button class="btn ghost" type="submit">Annuler</button></form>
  {:else}
    {#if form && 'totpDisabled' in form}<p role="status">Double authentification désactivée.</p>{/if}
    <p>État : <b>désactivée</b>. Une fois active, un mot de passe volé ne suffit plus pour entrer. L'activation ferme tes autres sessions.</p>
    <form method="POST" action="?/totpBegin" use:enhance class="inline">
      <label for="pw-totp">Ton mot de passe, pour confirmer</label>
      <input id="pw-totp" name="password" type="password" autocomplete="current-password" required />
      <button class="btn go" type="submit">Configurer</button>
    </form>
  {/if}
</section>

<section class="panel" aria-labelledby="phrase">
  <h2 id="phrase">Phrase de passe</h2>
  <p>
    Mêmes règles qu'à la création du compte : au moins 12 caractères (une phrase de plusieurs mots vaut mieux qu'un mot compliqué). Changer de phrase de passe
    ferme tes autres sessions.
  </p>
  {#if form && 'passwordError' in form && form.passwordError}<p class="error" role="alert">{form.passwordError}</p>{/if}
  {#if form && 'passwordChanged' in form && typeof form.passwordChanged === 'number'}
    <p role="status">Phrase de passe changée.{form.passwordChanged > 0 ? ` Autres sessions fermées : ${form.passwordChanged}.` : ''}</p>
  {/if}
  <form method="POST" action="?/passwordChange" use:enhance class="add">
    <div>
      <label for="pw-current">Phrase de passe actuelle</label>
      <input id="pw-current" name="current" type="password" autocomplete="current-password" required />
    </div>
    <div>
      <label for="pw-next">Nouvelle phrase de passe</label>
      <input id="pw-next" name="next" type="password" autocomplete="new-password" minlength="12" required />
    </div>
    <div>
      <label for="pw-confirm">Nouvelle phrase de passe, une deuxième fois</label>
      <input id="pw-confirm" name="confirm" type="password" autocomplete="new-password" minlength="12" required />
    </div>
    {#if data.totp.enabled}
      <div>
        <label for="code-pw">Code actuel de ton application (ou un code de secours)</label>
        <input id="code-pw" name="code" autocomplete="one-time-code" maxlength="20" required />
      </div>
    {/if}
    <button class="btn go" type="submit">Changer la phrase de passe</button>
  </form>
</section>

<section class="panel" aria-labelledby="sessions">
  <h2 id="sessions">Sessions ouvertes</h2>
  {#if form && 'sessionsRevoked' in form && typeof form.sessionsRevoked === 'number'}
    <p role="status">{form.sessionsRevoked > 0 ? `Autres sessions fermées : ${form.sessionsRevoked}.` : 'Aucune autre session n’était ouverte.'}</p>
  {/if}
  <p>
    {data.otherSessions === 0
      ? 'Aucune autre session ouverte : seulement celle-ci.'
      : data.otherSessions === 1
        ? 'Une autre session est ouverte (autre appareil ou autre navigateur).'
        : `${data.otherSessions} autres sessions sont ouvertes (autres appareils ou autres navigateurs).`}
    Une session dure au plus 90 jours, puis il faut se reconnecter.
  </p>
  <form method="POST" action="?/sessionsRevoke" use:enhance>
    <button class="btn ghost" type="submit">Déconnecter les autres sessions</button>
  </form>
</section>

<section class="panel" aria-labelledby="passkeys">
  <h2 id="passkeys">Clés d'accès</h2>
  <p>
    Une clé d'accès te connecte avec l'empreinte, le visage ou le code de ton appareil, sans mot de passe. Elle est liée à ce site : une fausse page de
    connexion ne peut pas l'utiliser.
  </p>
  {#if form && 'passkeyError' in form && form.passkeyError}<p class="error" role="alert">{form.passkeyError}</p>{/if}
  {#if data.passkeys.length}
    <ul class="keys">
      {#each data.passkeys as k (k.id)}
        <li>
          <div>
            <b>{k.name}</b>
            <span class="small muted"
              >ajoutée le {day(k.createdAt)}{k.lastUsedAt ? ` · utilisée le ${day(k.lastUsedAt)}` : ' · jamais utilisée'}{k.backedUp
                ? ' · synchronisée'
                : ''}</span
            >
          </div>
          <form method="POST" action="?/passkeyDelete" use:enhance>
            <input type="hidden" name="id" value={k.id} />
            <button class="btn ghost" type="submit" aria-label="Supprimer la clé {k.name}">Supprimer</button>
          </form>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="small muted">Aucune clé d'accès pour l'instant.</p>
  {/if}
  {#if supported}
    <form class="add" onsubmit={addPasskey}>
      <div>
        <label for="key-name">Nom (pour la reconnaître)</label>
        <input id="key-name" bind:value={keyName} maxlength="60" placeholder="Téléphone, ordinateur portable…" />
      </div>
      <div>
        <label for="pw-key">Ton mot de passe, pour confirmer</label>
        <input id="pw-key" type="password" bind:value={keyPassword} autocomplete="current-password" required />
      </div>
      {#if keyError}<p class="error" role="alert">{keyError}</p>{/if}
      {#if keyAdded}<p role="status">Clé « {keyAdded} » ajoutée.</p>{/if}
      <button class="btn go" type="submit" disabled={adding}>{adding ? 'En attente de ton appareil…' : 'Ajouter une clé d’accès'}</button>
    </form>
  {:else}
    <p class="small muted">Ce navigateur ne gère pas les clés d'accès.</p>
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
  section {
    margin-top: 16px;
  }
  section h2 {
    margin-top: 0;
  }
  .forms {
    display: grid;
    gap: 14px;
  }
  .inline {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: end;
  }
  .inline label {
    flex-basis: 100%;
  }
  .inline input {
    max-width: 220px;
  }
  .steps {
    padding-left: 20px;
    display: grid;
    gap: 12px;
  }
  .qr {
    background: #fff;
    padding: 6px;
    border-radius: 8px;
    display: block;
  }
  .secret {
    overflow-wrap: anywhere;
  }
  .codes {
    border-color: var(--ink);
  }
  .grid {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 8px;
    font-size: 16px;
  }
  .keys {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .keys li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 10px;
    flex-wrap: wrap;
  }
  .keys li div {
    display: grid;
  }
  .add {
    display: grid;
    gap: 12px;
    max-width: 420px;
    margin-top: 12px;
  }
</style>
