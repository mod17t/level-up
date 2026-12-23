<script lang="ts">
  // Prédire la sortie : le code à lire, et un champ pour écrire exactement ce qu'il affiche.
  import CodeBlock from './CodeBlock.svelte';

  let { code, value = $bindable('') }: { code: { language: string; source: string }; value?: string } = $props();

  // `text` : un texte à compléter (preuve à trous…), pas un programme.
  const proof = $derived(code.language === 'text');

  function initial(): string {
    try {
      return (JSON.parse(value) as { output?: string }).output ?? '';
    } catch {
      return '';
    }
  }
  let output = $state(initial());
  $effect(() => {
    value = JSON.stringify({ output });
  });
</script>

<div class="predict">
  <CodeBlock language={code.language} source={code.source} label={proof ? 'Texte à compléter' : "Code à lire (sans l'exécuter)"} />
  <label for="predict-output">{proof ? 'Tes réponses, une par ligne' : 'Ce que ce code affiche, exactement'}</label>
  <textarea id="predict-output" name="output" bind:value={output} rows={proof ? 10 : 5} spellcheck="false" autocomplete="off"></textarea>
  <p class="small muted">
    {proof ? "Une réponse par ligne, dans l'ordre et sans numéro." : 'Respecte les retours à la ligne. Les espaces en fin de ligne ne comptent pas.'}
  </p>
</div>

<style>
  .predict {
    padding: 14px;
  }
  textarea {
    font-family: var(--mono);
    font-size: 14px;
  }
  .small {
    margin: 6px 0 0;
  }
</style>
