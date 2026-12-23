<script lang="ts">
  // Éditeur CodeMirror 6. Sans JavaScript, le champ texte reste utilisable (amélioration progressive).
  import { onMount } from 'svelte';

  let {
    name,
    value = $bindable(''),
    language,
    label,
  }: { name: string; value?: string; language: 'php' | 'python' | 'java' | 'c' | 'asm' | 'sql'; label: string } = $props();

  // Tab indente dans l'éditeur : la façon d'en sortir au clavier est annoncée (WCAG 2.1.2, pas de piège au clavier).
  const uid = $props.id();
  const hintId = `${uid}-clavier`;
  let host: HTMLDivElement;
  let enhanced = $state(false);
  let view = $state.raw<import('@codemirror/view').EditorView | undefined>();

  // Valeur changée de l'extérieur (brouillon local restauré…) : on la reporte dans CodeMirror.
  $effect(() => {
    const next = value;
    if (view && next !== view.state.doc.toString()) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: next } });
    }
  });

  onMount(() => {
    let destroyed = false;
    (async () => {
      const [{ EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection }, { EditorState }, cmds, lang, { tags: t }, langPkg] = await Promise.all([
        import('@codemirror/view'),
        import('@codemirror/state'),
        import('@codemirror/commands'),
        import('@codemirror/language'),
        import('@lezer/highlight'),
        language === 'php'
          ? import('@codemirror/lang-php')
          : language === 'python'
            ? import('@codemirror/lang-python')
            : language === 'java'
              ? import('@codemirror/lang-java')
              : language === 'c'
                ? import('@codemirror/lang-cpp')
                : language === 'asm'
                  ? import('@codemirror/legacy-modes/mode/gas')
                  : import('@codemirror/lang-sql'),
      ]);
      const nonce = document.querySelector<HTMLMetaElement>('meta[name="csp-nonce"]')?.content ?? '';
      const languageExt =
        'php' in langPkg
          ? langPkg.php()
          : 'python' in langPkg
            ? // En Python, l'indentation fait partie de la syntaxe : quatre espaces, comme le veut la PEP 8.
              [langPkg.python(), lang.indentUnit.of('    ')]
            : 'java' in langPkg
              ? // Java : quatre espaces, la convention la plus répandue.
                [langPkg.java(), lang.indentUnit.of('    ')]
              : 'cpp' in langPkg
                ? [langPkg.cpp(), lang.indentUnit.of('    ')]
                : 'gas' in langPkg
                  ? [lang.StreamLanguage.define(langPkg.gas), lang.indentUnit.of('    ')]
                  : (langPkg as typeof import('@codemirror/lang-sql')).sql({ dialect: (langPkg as typeof import('@codemirror/lang-sql')).MySQL });
      const editor = new EditorView({
        parent: host,
        state: EditorState.create({
          doc: value,
          extensions: [
            lineNumbers(),
            // Les longues lignes passent à la ligne : tout le code reste lisible sans défilement horizontal.
            EditorView.lineWrapping,
            highlightActiveLine(),
            drawSelection({ cursorBlinkRate: 1000 }),
            cmds.history(),
            lang.indentOnInput(),
            lang.bracketMatching(),
            // Couleurs lisibles en clair comme en sombre (light-dark suit le thème du système).
            lang.syntaxHighlighting(
              lang.HighlightStyle.define([
                { tag: [t.keyword, t.operatorKeyword, t.modifier, t.controlKeyword], color: 'light-dark(#7a1fa2, #d7a6ff)' },
                { tag: [t.string, t.special(t.string)], color: 'light-dark(#1d6b34, #8fdc9f)' },
                { tag: [t.number, t.bool, t.null, t.atom], color: 'light-dark(#a2470c, #ffb27a)' },
                { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--soft)', fontStyle: 'italic' },
                { tag: [t.variableName, t.special(t.variableName)], color: 'light-dark(#0b4f8a, #8cc8ff)' },
                { tag: [t.function(t.variableName), t.function(t.propertyName)], color: 'light-dark(#5c3d00, #ffe27a)' },
                { tag: [t.typeName, t.className, t.namespace], color: 'light-dark(#7d1d3f, #ff9fc0)' },
                { tag: t.invalid, color: 'var(--ko)' },
              ]),
            ),
            // Curseur, sélection et focus visibles dans les deux thèmes (le thème par défaut de CodeMirror est clair).
            EditorView.theme({
              '.cm-content': { caretColor: 'var(--ink)' },
              '.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--ink)' },
              '&.cm-focused': { outline: '2px solid var(--ink)', outlineOffset: '-2px' },
              '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
                backgroundColor: 'light-dark(#ffe60080, #ffe60055)',
              },
              '&.cm-focused .cm-matchingBracket': { backgroundColor: 'transparent', outline: '1px solid var(--soft)' },
            }),
            keymap.of([...cmds.defaultKeymap, ...cmds.historyKeymap, cmds.indentWithTab]),
            languageExt,
            EditorView.contentAttributes.of({ 'aria-label': label, 'aria-describedby': hintId }),
            ...(nonce && !nonce.includes('%') ? [EditorView.cspNonce.of(nonce)] : []),
            EditorView.updateListener.of((u) => {
              if (u.docChanged) value = u.state.doc.toString();
            }),
          ],
        }),
      });
      if (destroyed) return editor.destroy();
      view = editor;
      enhanced = true;
    })();
    return () => {
      destroyed = true;
      view?.destroy();
    };
  });
</script>

<div class="cm" bind:this={host} hidden={!enhanced}></div>
<textarea {name} bind:value aria-label={label} class:hidden={enhanced} spellcheck="false" rows="14"></textarea>
{#if enhanced}<p class="keys" id={hintId}>Tab indente ; pour sortir de l’éditeur au clavier : Échap puis Tab.</p>{/if}

<style>
  .cm {
    font-size: 14px;
  }
  .cm :global(.cm-editor) {
    background: var(--code);
    min-height: 260px;
  }
  .cm :global(.cm-scroller) {
    font-family: var(--mono);
    line-height: 1.7;
    font-variant-ligatures: none;
  }
  .cm :global(.cm-gutters) {
    background: var(--code);
    border-right: 0;
    color: var(--soft);
  }
  .cm :global(.cm-activeLine),
  .cm :global(.cm-activeLineGutter) {
    background: color-mix(in srgb, var(--plane) 60%, transparent);
  }
  textarea {
    font-family: var(--mono);
    font-size: 14px;
    border: 0;
    border-radius: 0;
    background: var(--code);
    min-height: 260px;
    caret-color: var(--ink);
  }
  .keys {
    margin: 6px 0 0;
    font-size: 13px;
    color: var(--soft);
  }
  .hidden {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
  }
</style>
