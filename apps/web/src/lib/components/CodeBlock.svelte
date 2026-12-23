<script lang="ts">
  // Bloc de code en lecture seule (énoncés de quiz, code à prédire). Texte brut : jamais interprété comme du HTML.
  let { language, source, label }: { language: string; source: string; label?: string } = $props();
  const NAMES: Record<string, string> = {
    php: 'PHP',
    python: 'Python',
    java: 'Java',
    c: 'C',
    asm: 'Assembleur x86-64',
    sql: 'SQL',
    shell: 'Terminal',
    text: 'Texte',
    yaml: 'YAML',
    json: 'JSON',
    javascript: 'JavaScript',
  };
</script>

<figure class="code">
  <figcaption>{label ?? NAMES[language] ?? language}</figcaption>
  <pre><code>{source}</code></pre>
</figure>

<style>
  .code {
    margin: 10px 0;
    border: 1px solid var(--line);
    border-radius: 8px;
    overflow: hidden;
  }
  figcaption {
    font-size: 12px;
    font-weight: 600;
    color: var(--soft);
    background: var(--plane);
    padding: 4px 10px;
  }
  pre {
    margin: 0;
    padding: 12px 14px;
    background: var(--code);
    overflow-x: auto;
    font-size: 14px;
    line-height: 1.6;
  }
</style>
