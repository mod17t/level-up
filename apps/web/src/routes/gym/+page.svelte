<script lang="ts">
  import ExerciseList from '#lib/components/ExerciseList.svelte';
  let { data } = $props();
</script>

<svelte:head><title>Gym algo · Level Up</title></svelte:head>

<h1>Gym algo</h1>
<p class="lead">
  Des problèmes courts, hors parcours, pour entretenir les réflexes algorithmiques. Chacun cache un motif classique (deux pointeurs, pile, fenêtre glissante…) :
  il n'est révélé qu'une fois le problème réussi. À toi de le reconnaître. Les problèmes sont en PHP, en Python et en Java ; ceux dont le langage ou les notions
  arrivent plus tard dans le parcours l'indiquent.
</p>
<details class="panel method">
  <summary>La méthode d'entretien</summary>
  <ol>
    <li>Reformule le problème et écris deux ou trois exemples, dont un cas limite (vide, un seul élément, doublons).</li>
    <li>Décris d'abord la solution la plus simple, avec son coût, même si elle est lente.</li>
    <li>Cherche ce qui est recalculé ou essayé pour rien, et le motif qui l'évite ; annonce le nouveau coût.</li>
    <li>Code, puis déroule ton code à la main sur un exemple avant de lancer les tests.</li>
  </ol>
  <p class="small muted">Le chrono de chaque problème vise la durée d'un entretien. Il est indicatif et n'est pas enregistré.</p>
</details>
<progress value={data.done} max={Math.max(1, data.total)} aria-label="Problèmes réussis"></progress>
<p class="small muted">{data.done}/{data.total} problèmes réussis</p>

{#each data.levels as level (level.id)}
  <section class="panel level" aria-labelledby="niveau-{level.id}">
    <h2 id="niveau-{level.id}">{level.label}</h2>
    <ExerciseList items={level.problems} />
  </section>
{/each}

<style>
  progress {
    max-width: 420px;
    display: block;
    margin-top: 8px;
  }
  .level {
    margin-top: 20px;
  }
  .method {
    margin-top: 16px;
  }
  .method ol {
    margin: 8px 0;
    padding-left: 20px;
  }
  .level h2 {
    margin: 0;
  }
</style>
