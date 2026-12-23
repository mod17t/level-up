## Le pont avec la saison 4 et l'étape précédente

La recherche binaire de la saison 4 trouve une clé en O(log n) dans un tableau **trié**. Mais insérer dans un
tableau trié décale tout ce qui suit : O(n). La liste chaînée insère en O(1)… mais cherche en O(n). L'arbre binaire
de recherche réunit le meilleur des deux, tant qu'il reste équilibré.

## La règle

```
          4100
        /      \
     2050      6200
     /  \         \
   900  3000      8000
```

Pour **chaque** nœud : tout son sous-arbre gauche est plus petit, tout son sous-arbre droit plus grand. Chercher
3 000 : plus petit que 4 100, à gauche ; plus grand que 2 050, à droite ; trouvé. Insérer, c'est chercher, puis
accrocher le nouveau nœud là où la recherche est tombée sur `null`.

```php
final class TreeNode
{
    public ?TreeNode $left = null;
    public ?TreeNode $right = null;
    public function __construct(public readonly int $key) {}
}
```

## Les parcours

- **Infixe** (gauche, nœud, droite) : 900 2050 3000 4100 6200 8000. Les clés sortent **triées**.
- **Préfixe** (nœud, gauche, droite) : 4100 2050 900 3000 6200 8000. Réinsérer dans cet ordre reconstruit le même
  arbre.
- **Postfixe** (gauche, droite, nœud) : 900 3000 2050 8000 6200 4100. Les enfants avant le parent, comme pour
  libérer ou calculer une taille.

Une fonction récursive de trois lignes écrit chacun d'eux.

## La requête par intervalle

Pour lister les clés entre `a` et `b` dans l'ordre :

- descendre à gauche **seulement si** `a < clé du nœud` (sinon, tout ce qui est à gauche est trop petit) ;
- garder le nœud s'il est dans l'intervalle ;
- descendre à droite **seulement si** `clé du nœud < b`.

On ne visite que le chemin vers l'intervalle et les nœuds qu'on renvoie : O(hauteur + nombre de résultats).

## La hauteur

La **hauteur** est le nombre de nœuds du plus long chemin de la racine à une feuille. Elle décide de tous les
coûts. Avec des clés dans le désordre, elle reste de l'ordre de 2 à 3 log₂ n (une quarantaine de niveaux pour 100 000
clés), et un nœud se trouve en moyenne à environ 1,4 log₂ n de la racine. Avec des clés **triées** (des numéros de
caméras attribués dans l'ordre !), l'arbre devient une liste. Les arbres équilibrés (rouge-noir, AVL) se
réorganisent à chaque insertion pour l'éviter ; les index de base de données utilisent un cousin, le B-tree, que tu
verras à la saison 11.
