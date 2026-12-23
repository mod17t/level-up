**`firstFailing`** : une recherche dichotomique sur un intervalle demi-ouvert.

- L'invariant : tout commit avant `$low` passe, tout commit à partir de `$high` échoue. Au départ, `$high = $n + 1`
  représente « aucun commit n'échoue », sans appeler le critère.
- Chaque tour appelle `$fails` une fois et divise l'intervalle par deux : ⌈log2(n + 1)⌉ appels.
- Les pièges classiques : `$high = $n` (on ne sait plus dire « aucun »), `$middle` jamais exclu (boucle infinie),
  ou un appel de vérification en trop à la fin.

**`minimize`** : une version simple du *delta debugging*.

- On essaie de retirer de gros morceaux, puis des morceaux deux fois plus petits, jusqu'à un élément à la fois.
  Si l'échec persiste sans le morceau, on le jette pour de bon.
- Les gros morceaux font gagner beaucoup d'appels quand la plupart des lignes sont innocentes.
- La liste n'est minimale qu'après un passage complet, élément par élément, **sans aucun retrait** : un retrait
  peut rendre retirable un élément déjà examiné quand le critère n'est pas monotone.
- `array_slice` et `array_merge` gardent l'ordre et renumérotent les clés.
