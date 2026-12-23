<script lang="ts">
  import { enhance } from '$app/forms';
  let { data, form } = $props();
  let pending = $state(false);
  let clientError = $state<string | null>(null);
</script>

<svelte:head><title>Réglages · Level Up</title></svelte:head>

<h1>Réglages</h1>
<p class="lead">Compte, moteurs d'exécution et sauvegardes.</p>

<section class="panel">
  <h2>Sécurité</h2>
  <p>Double authentification (code à usage unique) et clés d'accès pour te connecter sans mot de passe.</p>
  <a class="btn" href="/reglages/securite">Gérer la sécurité du compte</a>
</section>

<section class="panel">
  <h2>Aides d'orientation</h2>
  <p>
    Certains challenges proposent jusqu'à 3 aides : des questions qui orientent ta réflexion, jamais la réponse. Elles sont désactivées par défaut. Une notion
    travaillée avec une aide reste « pratiquée » : elle ne passe « acquise » que sur un challenge réussi sans aide.
  </p>
  <form method="POST" action="?/hints" use:enhance class="row">
    <input type="hidden" name="enabled" value={data.hintsEnabled ? 'false' : 'true'} />
    <span class="small">État : <b>{data.hintsEnabled ? 'activées' : 'désactivées'}</b></span>
    <button class="btn ghost" type="submit">{data.hintsEnabled ? 'Désactiver les aides' : 'Activer les aides'}</button>
  </form>
</section>

<section class="panel">
  <h2>Moteur d'exécution (SQL, Java, C)</h2>
  <p>
    Les exercices SQL, Java, C et assembleur s'exécutent dans une machine isolée et sans réseau (Vercel Sandbox), avec de vrais MySQL 5.7 et 8.4, un JDK 21 et
    gcc. Cette machine part d'un instantané, à préparer de nouveau quand le site le demande ici.
  </p>
  <p class="small">
    État :
    {#if form?.built}
      <b>prêt</b> — instantané {form.built.snapshotId} ({form.built.sizeMb} Mo), préparé en {form.built.seconds} s.
    {:else if data.snapshotId && data.outdated}
      <b>à préparer de nouveau</b> : le site a évolué depuis la dernière préparation (nouveau langage ou correcteur amélioré). Tes challenges ne changent pas.
    {:else if data.snapshotId}
      <b>prêt</b> — instantané <code>{data.snapshotId}</code>.
    {:else}
      <b>pas encore préparé.</b>
    {/if}
  </p>
  {#if clientError}<p class="error" role="alert">{clientError}</p>
  {:else if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
  <form
    method="POST"
    action="?/buildSqlEngine"
    use:enhance={({ cancel }) => {
      if (pending) return cancel();
      pending = true;
      clientError = null;
      return async ({ result, update }) => {
        try {
          if (result.type === 'error') {
            clientError = `La préparation n’a pas abouti (${'status' in result && result.status ? `erreur ${result.status}` : 'serveur injoignable'}). Recharge la page pour voir l’état, puis réessaie.`;
            return;
          }
          await update();
        } catch {
          clientError = 'La préparation n’a pas abouti (serveur injoignable). Recharge la page pour voir l’état, puis réessaie.';
        } finally {
          pending = false;
        }
      };
    }}
  >
    <button class="btn" class:go={!data.snapshotId || (data.outdated && !form?.built)} disabled={pending}>
      {pending ? 'Préparation en cours (environ une minute)…' : data.snapshotId ? 'Préparer de nouveau le moteur' : 'Préparer le moteur'}
    </button>
  </form>
</section>
