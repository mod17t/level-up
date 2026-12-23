## Le glouton ne suffit pas

Une soute de 10 kg, trois colis : A (6 kg, priorité 30), B (5 kg, priorité 24), C (5 kg, priorité 24). A a le
meilleur rapport priorité / kilo (5 par kilo, contre 4,8). Le prendre d'abord laisse 4 kg, où rien ne tient :
30. Prendre B et C remplit la soute : 48.

Essayer tous les sous-ensembles (le backtracking de la saison 15) donne la bonne réponse, mais en 2ⁿ : 50
colis, c'est un million de milliards de sous-ensembles.

## L'état

Décider pour le colis `i`, c'est se demander : avec les colis **précédents** et la capacité **qu'il reste**,
que peut-on faire de mieux ? D'où l'état : `meilleur[i][c]`, la meilleure valeur avec les `i` premiers colis
et une capacité `c`.

Pour le colis `i` (poids `p`, valeur `v`), deux choix :

- ne pas le prendre : `meilleur[i - 1][c]` ;
- le prendre, s'il tient (`p <= c`) : `v + meilleur[i - 1][c - p]`.

`meilleur[0][c] = 0` pour toute capacité : sans colis, aucune valeur.

```python
def meilleure_valeur(colis, capacite):
    n = len(colis)
    meilleur = [[0] * (capacite + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        poids, valeur = colis[i - 1]
        for c in range(capacite + 1):
            meilleur[i][c] = meilleur[i - 1][c]
            if poids <= c:
                meilleur[i][c] = max(meilleur[i][c], valeur + meilleur[i - 1][c - poids])
    return meilleur[n][capacite]
```

Il y a `(n + 1) × (capacite + 1)` cases, deux lectures chacune : O(n × capacité). C'est rapide tant que la
capacité est un entier raisonnable. Avec des poids en grammes et une capacité de 500 kg, la table a 500 000
colonnes : on arrondit à une unité plus grossière (les 100 g) si le problème l'autorise.

## Retrouver le chargement

La table donne 48 ; le répartiteur veut savoir **quels** colis. On remonte depuis `meilleur[n][capacite]` :
pour chaque colis, du dernier au premier, la valeur a-t-elle changé en l'ajoutant ? Si
`meilleur[i][c] == meilleur[i - 1][c]`, on peut s'en passer ; sinon il est dans le chargement, et l'on continue
avec la capacité qu'il laisse. La liste obtenue est à l'envers, à retourner si l'ordre compte.

## Une seule ligne

La ligne `i` ne lit que la ligne `i - 1`. On peut ne garder qu'une ligne et la mettre à jour sur place, à une
condition : parcourir les capacités **de la plus grande à la plus petite**. Ainsi, quand on calcule la case
`c`, la case `c - poids` contient encore la valeur **sans** ce colis.

Dans l'ordre croissant, la case `c - poids` a déjà été mise à jour **avec** ce colis : il serait compté
plusieurs fois. C'est faux pour des colis uniques, mais c'est exactement la variante où chaque type de colis
existe en **exemplaires illimités**.

## Les variantes

- **Remplir exactement** la capacité : une capacité est atteignable ou non. On initialise `meilleur[0][0] = 0`
  et toutes les autres cases de la ligne 0 à « impossible » (`float("-inf")`, ou `None` traité à part) ; la
  réponse est `meilleur[n][capacite]`, impossible s'il n'existe aucun remplissage exact.
- **Deux contraintes** (poids et volume) : l'état devient `(i, poids restant, volume restant)`. La table a
  `n × P × V` cases ; avec des contraintes de quelques dizaines d'unités, cela reste petit.
- **Compter** les chargements au lieu de maximiser : additionner au lieu de prendre le maximum.

Dans tous les cas, la question à se poser reste la même : de quoi ai-je besoin de me souvenir pour décider
des objets qui restent ?
