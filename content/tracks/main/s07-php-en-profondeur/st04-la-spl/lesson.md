## Le pont avec l'étape précédente

Les générateurs traitent un flux élément par élément. Mais un flux doit parfois être **réordonné** : les réparations
les plus urgentes d'abord, les alertes dans l'ordre d'arrivée. Pour ça, il faut des structures de données, et PHP en
livre plusieurs dans la SPL (Standard PHP Library).

## Le tableau PHP fait tout… à un prix

Un tableau PHP est une table de hachage ordonnée : il sert de liste, de dictionnaire, de pile. Mais :

- `array_shift($a)` retire le premier élément **et renumérote** toutes les clés : O(n) à chaque retrait.
- Garder un tableau trié en appelant `sort` à chaque ajout : O(n log n) à chaque ajout.

Sur quelques dizaines d'éléments, c'est sans importance. Sur une file de 100 000 messages, c'est la différence entre
quelques millisecondes et plusieurs secondes, et l'écart grandit comme n² : deux fois plus de messages, quatre fois
plus de temps.

## Les structures de la SPL

```php
$queue = new SplQueue();          // file : premier entré, premier sorti
$queue->enqueue('AB-123-CD');
$queue->dequeue();                // O(1)

$stack = new SplStack();          // pile : dernier entré, premier sorti
$stack->push('x');
$stack->pop();

$heap = new SplMinHeap();         // le plus petit toujours en tête
$heap->insert(42);
$heap->extract();                 // O(log n)

$pq = new SplPriorityQueue();     // la plus haute priorité sort en premier
$pq->insert('freins', 3);
$pq->extract();                   // 'freins'
```

`SplObjectStorage` est un ensemble d'**objets** (avec, si besoin, une donnée associée à chacun) : on y teste la
présence d'un objet sans passer par un identifiant.

## Le piège de la priorité égale

Un tas ne garde pas l'ordre d'arrivée des éléments de même priorité. `SplPriorityQueue` non plus : deux réparations
d'urgence 2 peuvent sortir dans n'importe quel ordre. Pour être juste (« premier arrivé, premier servi » à urgence
égale), on donne une priorité composée :

```php
$pq->insert($plate, [$urgency, -$arrival]);   // les tableaux se comparent élément par élément
```

À urgence égale, le plus petit numéro d'arrivée a le plus grand `-$arrival`, donc sort en premier.

## Itérer vide la structure

Parcourir un `SplPriorityQueue` ou un tas avec `foreach` **retire** les éléments au passage. Pour regarder sans
consommer, on clone la structure, ou on utilise `top()`.
