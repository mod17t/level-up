## Le pont avec les étapes précédentes

La saison 7 t'a fait utiliser `SplPriorityQueue`, et l'étape précédente t'a montré un arbre où l'on cherche
n'importe quelle clé. Le tas est un arbre plus modeste : il ne sait trouver que **le minimum**, mais il le fait
en O(1), et il tient dans un simple tableau.

## Un arbre dans un tableau

Un tas est un arbre binaire **complet** : rempli niveau par niveau, de gauche à droite. On le range dans un tableau
dans cet ordre, sans aucun pointeur :

```
           1                    case :  0  1  2  3  4  5
        /     \                 valeur: 1  3  2  7  4  6
      3         2
    /   \      /                parent de i : intdiv(i - 1, 2)
   7     4    6                 enfants de i : 2i + 1 et 2i + 2
```

La règle d'un **tas min** : chaque parent est plus petit ou égal à ses enfants. Rien n'est dit entre frères : un tas
n'est **pas** trié, il garantit seulement que la racine est le minimum.

## Ajouter : remonter

On place la valeur à la fin du tableau, puis, tant qu'elle est plus petite que son parent, on les échange.

```php
private function siftUp(int $i): void
{
    while ($i > 0) {
        $parent = intdiv($i - 1, 2);
        if ($this->items[$parent] <= $this->items[$i]) {
            return;
        }
        [$this->items[$parent], $this->items[$i]] = [$this->items[$i], $this->items[$parent]];
        $i = $parent;
    }
}
```

## Retirer le minimum : descendre

On garde la racine, on met le **dernier** élément à sa place, puis, tant qu'il est plus grand que le plus petit de
ses enfants, on l'échange avec cet enfant. Chaque opération parcourt au plus la hauteur : O(log n).

## Construire un tas d'un coup

Quand toutes les valeurs arrivent d'un coup, on peut les insérer une par une : O(n log n). On peut aussi faire
mieux, en rangeant le tableau **sur place**, de bas en haut :

1. Les cases de `intdiv(n, 2)` à `n − 1` n'ont pas d'enfant : ce sont des feuilles, déjà des petits tas.
2. On prend les autres cases **de la dernière à la racine**, et on fait **descendre** chacune, exactement comme
   après un retrait.
3. Quand une case descend, ses deux sous-arbres sont déjà des tas (on les a traités avant) : une descente suffit.

```text
[9, 8, 7, 6, 5, 4, 3]      n = 7 : les cases 3 à 6 sont des feuilles
case 2 (7) descend   →  [9, 8, 3, 6, 5, 4, 7]
case 1 (8) descend   →  [9, 5, 3, 6, 8, 4, 7]
case 0 (9) descend   →  [3, 5, 4, 6, 8, 9, 7]      un tas min
```

**Pourquoi c'est O(n), et pas O(n log n).** Une descente coûte au plus la hauteur sous la case, et la plupart des
cases sont en bas. Pour un tas de 1 023 cases (10 niveaux) : 512 feuilles ne descendent pas, 256 cases descendent
d'au plus 1 niveau, 128 d'au plus 2, 64 d'au plus 3… et la racine seule d'au plus 9. Au total, au plus
256 × 1 + 128 × 2 + 64 × 3 + 32 × 4 + 16 × 5 + 8 × 6 + 4 × 7 + 2 × 8 + 1 × 9 = 1 013 échanges, **moins que n**. Avec
des insertions une par une, une liste rangée à l'envers fait remonter presque chaque valeur jusqu'à la racine :
environ 8 000 échanges pour les mêmes 1 023 valeurs. C'est une question classique d'entretien : « pourquoi la
construction d'un tas est-elle linéaire ? »

## Le tri par tas

Un tas donne un tri : on le construit en O(n), puis on retire le minimum n fois, en O(log n) chaque fois. Total
**O(n log n)**, comme le tri fusion, même dans le pire cas. La version classique travaille **en place** avec un tas
max : la racine (le plus grand) est échangée avec la dernière case, le tas perd une case, la nouvelle racine
descend, et le tableau se trie de la fin vers le début, sans mémoire supplémentaire.

## Les k meilleurs d'un flux

Trier 500 000 compteurs pour en garder 10 coûte O(n log n) et demande de tout garder en mémoire. Avec un tas **min**
de taille k :

- tant que le tas a moins de k éléments, on ajoute ;
- ensuite, chaque nouvel élément **meilleur que la racine** (le moins bon des k gardés) la remplace.

Coût : O(n log k), mémoire : O(k). Pour k = 10, c'est presque linéaire, et le flux n'est jamais chargé.
