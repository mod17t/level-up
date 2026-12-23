**Couper en deux** : chaque test élimine la moitié des versions restantes. Pour 1 000 000 de versions,
⌈log₂(1 000 000)⌉ = 20 tests suffisent, contre jusqu'à 1 000 000 en testant une à une.

**L'invariant d'abord** : « tout ce qui est avant `$low` est sain, tout ce qui est à partir de `$high` est
cassé ». Chaque branche le préserve : si `$mid` est cassée, la première cassée est `$mid` ou avant
(`$high = $mid`) ; sinon elle est après (`$low = $mid + 1`). Quand `$low === $high`, c'est la réponse.

**Les erreurs classiques** : `$high = $mid - 1` (on perd peut-être la réponse), `$low = $mid` (boucle infinie
quand `$high = $low + 1`), oublier le cas « aucune version cassée » (`$low === $count`).

**C'est `git bisect`** : le même algorithme cherche le commit qui a introduit un bug.
