## Ce qui sert des étapes précédentes

Tu as écrit une recherche binaire (étape 4) et une fusion à deux pointeurs (étape 2), et tu les as testées sur
les cas limites. Les tests disent : « ça marche sur ces cas ». Cette étape ajoute la question des grandes équipes
en revue de code : **pourquoi est-ce que ça marche sur tous les cas ?**

## Trois phrases par boucle

Pour toute boucle, on répond à trois questions :

1. **L'invariant** : une phrase vraie avant le premier tour, et que chaque tour garde vraie.
2. **La terminaison** : une quantité entière, jamais négative, qui **diminue strictement** à chaque tour. Elle ne
   peut pas diminuer indéfiniment : la boucle s'arrête.
3. **La sortie** : à l'arrêt, l'invariant et la condition d'arrêt, ensemble, donnent le résultat annoncé.

## Exemple : la recherche de borne

On cherche le dernier indice `i` tel que `$a[$i] <= $x`, dans `$a` trié.

```php
$lo = 0; $hi = count($a) - 1; $best = -1;
while ($lo <= $hi) {
    $mid = intdiv($lo + $hi, 2);
    if ($a[$mid] <= $x) { $best = $mid; $lo = $mid + 1; }
    else                { $hi = $mid - 1; }
}
return $best;
```

- **Invariant** : tout indice avant `lo` vérifie `$a[$i] <= $x`, et `$best` est le plus grand d'entre eux (ou -1) ;
  tout indice après `hi` vérifie `$a[$i] > $x`. Vrai au départ (aucun indice avant 0 ni après `count - 1`).
  Chaque branche le garde : si `$a[$mid] <= $x`, tous les indices jusqu'à `mid` le vérifient aussi, car `$a` est
  trié.
- **Terminaison** : `hi - lo + 1`, le nombre de candidats. Chaque tour met `lo` au-delà de `mid` ou `hi` en deçà :
  il diminue d'au moins 1.
- **Sortie** : `lo > hi`, il ne reste aucun candidat ; d'après l'invariant, la réponse est `$best`.

Écrire `hi = mid` casserait la terminaison : quand `lo == hi`, `mid == lo`, et plus rien ne bouge.

## Chercher la réponse elle-même

Souvent, il n'y a pas de liste triée, mais une **question oui/non monotone** : « avec une capacité `c`, tout
tient-il ? ». Si `c` suffit, toute capacité plus grande suffit aussi : les réponses se rangent en « non, non, …,
oui, oui ». On cherche le premier « oui » par recherche binaire sur la **plage des réponses possibles** :

- la borne basse est une valeur dont on sait qu'elle ne peut pas être dépassée vers le bas ;
- la borne haute, une valeur qui suffit à coup sûr ;
- chaque tour fait **une vérification**, souvent en O(n).

Coût total : O(n × log(plage)). Pour une plage d'un milliard, une trentaine de vérifications.

## Ce que la preuve apporte

Elle te dit **quels tests écrire** (les cas où l'invariant est le plus fragile : bornes, égalités, données
vides) et elle se défend en revue en trois phrases. Un invariant que tu ne sais pas énoncer est souvent le signe
d'une boucle que tu ne comprends pas encore.
