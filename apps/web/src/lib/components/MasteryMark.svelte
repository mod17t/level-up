<script lang="ts">
  // Forme de la maîtrise (phase 3) : vide, pointillée, à moitié pleine, pleine, pleine et jaune (ancrée).
  let { state, label }: { state: 'unseen' | 'discovered' | 'practiced' | 'acquired' | 'anchored'; label: string } = $props();
</script>

<span class="mark {state}" role="img" aria-label={label} title={label}></span>

<style>
  .mark {
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid var(--ink);
    flex: none;
    vertical-align: -2px;
  }
  .unseen {
    border-color: var(--line);
  }
  .discovered {
    border-style: dotted;
  }
  .practiced {
    background: linear-gradient(90deg, var(--ink) 50%, transparent 50%);
  }
  .acquired {
    background: var(--ink);
  }
  .anchored {
    background: var(--yel);
    box-shadow:
      0 0 0 2px var(--bg),
      0 0 0 3px var(--ink);
    border-color: var(--ink);
  }
</style>
