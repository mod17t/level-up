---
title: La liste chaînée
level: 2
kind: procedural
minutes: 5
summary: Des nœuds reliés par des pointeurs ; insérer ou retirer un nœud qu'on tient déjà coûte O(1), trouver le k-ième coûte O(n).
seeAlso: [algo.file, php.moteur]
---
## Le principe

Chaque **nœud** contient une valeur et une référence vers le nœud suivant (et, dans une liste **doublement**
chaînée, vers le précédent). La liste garde la tête et, souvent, la queue.

```php
final class Node
{
    public ?Node $next = null;
    public function __construct(public mixed $value) {}
}
```

En PHP, une propriété qui contient un objet est une poignée vers cet objet : `$a->next = $b` relie deux nœuds sans
rien copier.

## Les coûts

| Opération | Tableau | Liste chaînée |
|---|---|---|
| lire le k-ième élément | O(1) | O(n) : il faut suivre les liens |
| insérer en tête | O(n) (renumérotation) | O(1) |
| insérer après un nœud qu'on tient | O(n) | O(1) |
| retirer un nœud qu'on tient (doublement chaînée) | O(n) | O(1) |

## Où elle sert vraiment

Seule, une liste chaînée est rarement le bon choix en PHP. Mais **combinée à une table de hachage** qui donne
directement le nœud d'une clé, elle donne le cache LRU : trouver en O(1), déplacer en tête en O(1), évincer la queue
en O(1). C'est aussi la structure sous `SplDoublyLinkedList`, `SplQueue` et `SplStack`.

## Les bugs classiques

Oublier de mettre à jour la **queue** quand on retire le dernier nœud, ou le pointeur **précédent** du suivant :
la liste paraît correcte dans un sens et cassée dans l'autre. Dessine les flèches avant d'écrire le code.
