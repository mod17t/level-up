<script lang="ts">
  // Page d'erreur : un message simple en français, sans détail technique (journalisé côté serveur avec son identifiant).
  import { page } from '$app/state';

  const notFound = $derived(page.status === 404);
</script>

<svelte:head><title>{notFound ? 'Page introuvable' : 'Erreur'} · Level Up</title></svelte:head>

<h1>{notFound ? 'Page introuvable' : 'Quelque chose s’est mal passé'}</h1>
{#if notFound}
  <p>Cette page n'existe pas, ou plus.</p>
{:else}
  <p>{page.error?.message ?? 'Une erreur inattendue est survenue.'} Réessaie dans un instant.</p>
  {#if page.error?.id}<p class="small muted">Référence de l'erreur : <code>{page.error.id}</code></p>{/if}
{/if}
<p><a class="btn" href="/">Revenir à l'accueil</a></p>
