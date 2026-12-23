## Ce qui sert des saisons précédentes

Tu manipules déjà des ensembles (`set` en Python, `array_unique` en PHP), des relations (une table de liaison
SQL, les arêtes d'un graphe) et des fonctions (un tableau associatif). Cette étape donne leurs propriétés
précises : ce sont elles que les démonstrations des étapes suivantes et des saisons 15 à 17 invoquent.

## Ensembles

| Opération | Notation | Python |
|---|---|---|
| union | A ∪ B | `a \| b` |
| intersection | A ∩ B | `a & b` |
| différence | A \ B | `a - b` |
| inclusion | A ⊆ B | `a <= b` |
| produit cartésien | A × B | `set(itertools.product(a, b))` |

Le produit cartésien `A × B` est l'ensemble des **couples** `(a, b)` avec a dans A et b dans B. On note `|A|` le
nombre d'éléments de A (son **cardinal**). Alors `|A × B| = |A| × |B|`, et un ensemble de n éléments a 2ⁿ
**parties** (chaque élément est dedans ou non).

## Relations

Une relation R sur un ensemble E est un ensemble de couples de E × E : `(x, y) ∈ R` se lit « x est en relation
avec y ». Elle peut être :

- **réflexive** : `(x, x) ∈ R` pour tout x de E ;
- **symétrique** : si `(x, y) ∈ R`, alors `(y, x) ∈ R` ;
- **antisymétrique** : si `(x, y)` et `(y, x)` sont dans R, alors `x = y` ;
- **transitive** : si `(x, y)` et `(y, z)` sont dans R, alors `(x, z) ∈ R`.

Attention : « antisymétrique » n'est pas le contraire de « symétrique ». La relation `=` est les deux à la fois.

## Équivalences et ordres

Une relation **d'équivalence** (réflexive, symétrique, transitive) découpe E en **classes** disjointes, dont la
réunion est E : « même reste modulo 7 », « reliés par un chemin ». Chaque élément est dans exactement une classe.

Pour regrouper des objets par classe, on choisit un **représentant canonique** : une fonction qui donne la même
valeur à deux objets si et seulement s'ils sont équivalents. On groupe ensuite par cette valeur dans un dict.
Exemple : deux mots sont des anagrammes si et seulement s'ils ont la même suite de lettres triées.

Une relation **d'ordre** (réflexive, antisymétrique, transitive) peut être **partielle** : « est inclus dans » ne
compare pas {1} et {2}. Le tri topologique de la saison 15 range les éléments d'un ordre partiel.

## La fermeture transitive

La plus petite relation transitive qui contient R : on ajoute `(x, z)` dès que `(x, y)` et `(y, z)` sont
présents, jusqu'à ce que rien ne change. Sur un graphe, c'est « peut atteindre ». L'algorithme de **Warshall**
la calcule en O(n³) : pour chaque élément k pris comme intermédiaire, tout x qui atteint k atteint aussi tout ce
que k atteint. Un parcours depuis chaque sommet le fait aussi, en O(n × (n + m)).

## Fonctions

Une fonction f : A → B associe à chaque élément de A **une seule** image. Elle est :

- **injective** si deux éléments distincts ont des images distinctes ;
- **surjective** si tout élément de B est l'image d'au moins un élément ;
- **bijective** si elle est les deux : elle a alors une réciproque, et `|A| = |B|` pour des ensembles finis.

Si `|A| > |B|`, aucune fonction de A vers B n'est injective : c'est le **principe des tiroirs**, qui garantit les
collisions de hachage.
