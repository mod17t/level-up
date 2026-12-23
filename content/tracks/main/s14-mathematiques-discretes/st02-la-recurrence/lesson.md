## Ce qui sert des saisons précédentes

À la saison 4, un invariant de boucle se démontrait en deux temps : vrai avant le premier tour, et conservé
par chaque tour. C'est exactement une **récurrence** sur le nombre de tours. Cette étape généralise l'idée à
tous les entiers, puis à toutes les structures, et prépare la saison 15, où chaque fonction récursive se
démontre ainsi.

## Le principe

Pour démontrer qu'une propriété P(n) est vraie pour tout entier n ≥ n₀ :

1. **Base** : démontrer P(n₀).
2. **Hérédité** : prendre un n ≥ n₀ **quelconque**, supposer P(n) (l'**hypothèse de récurrence**), et en
   déduire P(n + 1).

Comme une rangée de dominos : le premier tombe, et chacun fait tomber le suivant.

**Exemple.** Pour tout n ≥ 1, `1 + 2 + … + n = n(n + 1) / 2`.

- Base : n = 1, le membre de gauche vaut 1, celui de droite 1 × 2 / 2 = 1.
- Hérédité : supposons la formule vraie pour n. Alors
  `1 + … + n + (n + 1) = n(n + 1)/2 + (n + 1) = (n + 1)(n + 2)/2`, ce qui est la formule pour n + 1.

## La récurrence forte

Parfois, P(n + 1) ne se déduit pas de P(n) mais d'un cas plus ancien. On suppose alors P(n₀), …, P(n) **toutes**
vraies. Si l'hérédité recule de k rangs, il faut k cas de base consécutifs, sinon certains nombres ne sont
jamais atteints.

**Exemple.** Tout nombre n ≥ 2 est un produit de nombres premiers. Si n est premier, c'est fini ; sinon
n = a × b avec 2 ≤ a, b < n, et a et b, plus petits, sont des produits de premiers par hypothèse.

## La récurrence structurelle

Sur les arbres, les listes, les expressions : démontrer la propriété pour les plus petites structures (une
feuille, une liste vide), puis pour une structure construite à partir de parties qui la vérifient.
**Exemple** : un arbre binaire dont chaque nœud a 0 ou 2 enfants a une feuille de plus que de nœuds internes.
Une feuille seule : 1 feuille, 0 nœud interne. Un nœud dont les deux sous-arbres ont `f₁ = i₁ + 1` et
`f₂ = i₂ + 1` : `f₁ + f₂ = (i₁ + i₂ + 1) + 1`.

## Les fausses preuves

« Tous les chevaux d'un groupe ont la même couleur. » Base : un cheval, évident. Hérédité : dans un groupe de
n + 1 chevaux, les n premiers ont la même couleur, les n derniers aussi, et les deux groupes ont des chevaux en
commun… sauf pour n + 1 = 2 : les deux groupes d'un cheval sont disjoints. Une hérédité doit valoir pour **tous**
les n ≥ n₀, y compris le premier. Les autres erreurs classiques : oublier la base, ou prendre trop peu de bases en
récurrence forte.

## Une preuve qui calcule

Une preuve **constructive** dit comment fabriquer l'objet dont elle démontre l'existence. Traduite en code, la
base devient le cas de base et l'hérédité la construction : la preuve est un algorithme récursif, juste par
construction. Avant d'en faire du code de production, regarde la profondeur : si l'hérédité recule d'un pas, la
profondeur vaut n, et Python s'arrête vers mille appels imbriqués. Une boucle, ou une formule directe tirée de
la preuve, fait le même travail sans pile.
