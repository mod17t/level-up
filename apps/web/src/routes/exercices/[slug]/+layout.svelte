<script lang="ts">
  // La page d'exercice garde son état local (code de l'éditeur, brouillon, résultats) d'un exercice à l'autre quand
  // SvelteKit réutilise le composant après un lien interne : on la recrée à chaque changement d'exercice.
  import { page } from '$app/state';

  let { children } = $props();
</script>

{#key page.params.slug}
  {@render children()}
{/key}
