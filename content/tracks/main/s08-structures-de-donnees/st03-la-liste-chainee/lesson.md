## Le pont avec l'étape précédente

La file à indice de tête et le tampon circulaire travaillent aux **extrémités**. Pour retirer un élément du
**milieu** en O(1), comme dans un cache où l'élément consulté remonte en tête, il faut une autre structure.

## Des nœuds et des liens

```php
final class Node
{
    public ?Node $next = null;
    public function __construct(public string $value) {}
}

$a = new Node('cam-1');
$b = new Node('cam-2');
$a->next = $b;            // a → b
```

Une propriété qui contient un objet en est une **poignée** (saison 7) : `$a->next = $b` relie sans rien copier, et
modifier `$b` se voit depuis `$a->next`.

## Insérer, retirer, parcourir

- **Insérer en tête** : le nouveau nœud pointe vers l'ancienne tête, puis devient la tête. O(1).
- **Ajouter en fin** : avec une référence vers la **queue**, O(1) ; sans, il faut parcourir toute la liste.
- **Parcourir** : `for ($n = $head; $n !== null; $n = $n->next)`.
- **Inverser sur place** : trois variables, `$prev`, `$cur`, `$next`. On **sauvegarde** `$cur->next` avant de le
  faire pointer vers `$prev`, sinon la suite de la liste est perdue.

## Un piège du moteur

Quand plus rien ne désigne la tête d'une très longue liste, PHP libère le premier nœud, ce qui libère le suivant, et
ainsi de suite, **récursivement**. Avec des centaines de milliers de nœuds, cette cascade peut faire déborder la
pile du moteur et tuer le processus. Pour une très longue liste, on la vide nœud par nœud, ou on préfère un
tableau. C'est une raison de plus pour laquelle les listes chaînées servent surtout en morceaux courts.

## La liste doublement chaînée

Chaque nœud a aussi un `prev`. Retirer un nœud qu'on tient devient O(1) : son précédent pointe vers son suivant, et
inversement. Quatre liens à tenir à jour, plus la tête et la queue quand le nœud est à une extrémité. **C'est là que
naissent les bugs** : un oubli, et la liste est juste dans un sens et fausse dans l'autre.

## Le cache LRU

« Least Recently Used » : quand le cache est plein, on évince l'élément utilisé **le moins récemment**.

- une **table de hachage** `clé → nœud` trouve un élément en O(1) ;
- une **liste doublement chaînée** garde l'ordre d'utilisation : le plus récent en tête, le plus ancien en queue ;
- chaque lecture ou écriture **déplace** le nœud en tête ; l'éviction retire la queue.

Toutes les opérations sont en O(1). C'est un grand classique des entretiens, et le principe des caches de
navigateurs, de bases de données et de processeurs.
