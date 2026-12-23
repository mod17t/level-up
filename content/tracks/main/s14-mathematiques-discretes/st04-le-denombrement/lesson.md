## Ce qui sert des saisons précédentes

La complexité d'un algorithme est un dénombrement : combien de tours de boucle, combien de sous-ensembles le
backtracking explore-t-il (2ⁿ), combien d'ordres pour la tournée de nuit (n!). Et les probabilités de l'étape 7
se calculent en comptant les cas favorables. Cette étape donne les outils pour compter **sans énumérer**.

## Somme et produit

- **Règle de la somme** : des choix **exclusifs** s'additionnent. Un code de 4 ou 5 chiffres : 10⁴ + 10⁵.
- **Règle du produit** : des choix **successifs** se multiplient. Deux lettres puis trois chiffres : 26² × 10³.

## Ordonner, choisir

`n!` (« factorielle n ») est le produit `1 × 2 × … × n` : `5! = 120`, et par convention `0! = 1`. C'est le nombre
d'ordres possibles de n objets : n choix pour le premier, n − 1 pour le second, et ainsi de suite.

| On compte… | Formule | n = 5, k = 2 |
|---|---|---|
| les ordres de n objets | n! | 120 |
| les suites de k objets distincts parmi n (l'ordre compte) | n! / (n − k)! | 20 |
| les sous-ensembles de k objets parmi n (l'ordre ne compte pas) | C(n, k) = n! / (k! (n − k)!) | 10 |
| les suites de k objets parmi n, répétition permise | nᵏ | 25 |
| les choix de k objets parmi n types, répétition permise | C(n + k − 1, k) | 15 |

Pour la dernière ligne, les **étoiles et les barres** : k étoiles (les objets) et n − 1 barres (les séparations
entre types). `★★|★|` représente 2 objets du premier type, 1 du deuxième, 0 du troisième. Choisir les places
des k étoiles parmi n + k − 1 détermine tout.

## Le triangle de Pascal

`C(n, k) = C(n − 1, k − 1) + C(n − 1, k)` : un sous-ensemble de k objets contient le dernier objet (il reste
k − 1 objets à choisir parmi n − 1) ou non (k parmi n − 1). Le triangle se calcule ligne par ligne, avec des
additions seules. Pour un coefficient isolé, `C(n, k) = n (n − 1) … (n − k + 1) / k!` se calcule en divisant au
fur et à mesure : après le i-ème facteur, le produit partiel vaut C(n, i) × …, toujours entier.

## L'inclusion-exclusion

Pour compter les éléments qui ont **au moins une** de plusieurs propriétés :

```text
|A ∪ B| = |A| + |B| − |A ∩ B|
|A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|
```

Le plus souvent, on compte par **complément** ceux qui n'en ont **aucune** : total − |A ∪ B ∪ …|. Quand les m
propriétés sont « symétriques » (chaque intersection de i propriétés a la même taille), la somme se réduit à
`Σ (−1)ⁱ C(m, i) × (taille d'une intersection de i propriétés)`.

**Exemple** : les **dérangements**, mélanges de n colis où aucun ne revient dans son casier, sont
`Σ (−1)ⁱ C(n, i) (n − i)!`. Pour n = 4 : 24 − 24 + 12 − 4 + 1 = 9.

## Le principe des tiroirs

Ranger n + 1 objets dans n tiroirs met deux objets dans le même tiroir ; plus généralement, un tiroir en contient
au moins ⌈objets / tiroirs⌉. Il prouve l'existence d'une collision sans dire laquelle : parmi n + 1 entiers, deux
ont le même reste modulo n.

## Quand les nombres deviennent énormes

Les entiers Python n'ont pas de limite, mais C(10⁶, 5 × 10⁵) a 300 000 chiffres et chaque opération sur lui
coûte cher. Les exercices de cette étape restent à des tailles où les résultats exacts se calculent vite ;
l'étape suivante apprend à compter **modulo un nombre premier**, ce qui garde des nombres petits même pour
des milliards de configurations.
