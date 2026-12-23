## Le pont avec la saison 4

Depuis la saison 4, tu comptes et retrouves en O(1) avec un tableau associatif : `isset($seen[$plate])`. Cette étape
ouvre la boîte : comment PHP fait-il pour retrouver une clé parmi un million sans les parcourir ?

## Des cases et un calcul

Une table de hachage réserve un nombre de **cases** (sa capacité). Pour ranger une clé :

```
index = hash(clé) % capacité
```

Pour la retrouver, on refait le même calcul et on va directement à la bonne case. Tant que chaque case contient peu
de clés, c'est O(1).

## La fonction de hachage

Elle doit être **déterministe** (même clé, même résultat) et **bien disperser**. Additionner les codes des caractères
est un mauvais choix : `cam-12` et `cam-21` tombent toujours ensemble. FNV-1a mélange chaque octet par un
« ou exclusif » puis une multiplication :

```php
public static function hash(string $key): int
{
    $h = 2166136261;                               // valeur de départ de FNV-1a 32 bits
    foreach (str_split($key) as $char) {
        $h ^= ord($char);                          // mélange l'octet
        $h = ($h * 16777619) & 0xFFFFFFFF;         // multiplie, et garde 32 bits
    }
    return $h;
}
```

## Les collisions

Deux clés différentes peuvent tomber dans la même case. Avec le **chaînage**, chaque case contient une petite liste
de paires `[clé, valeur]`. Chercher une clé, c'est calculer sa case, puis parcourir cette liste en comparant les
clés.

## Le facteur de charge

Le **facteur de charge** est `nombre de clés / capacité`. Plus il monte, plus les listes s'allongent. Au-delà de
0,75, on **double** la capacité et on range de nouveau chaque clé dans sa nouvelle case. Ce redimensionnement coûte
O(n), mais il double l'espace à chaque fois : sur n insertions, le travail total reste O(n). C'est encore l'analyse
**amortie** de l'étape 2.

## Ce que fait PHP

Un tableau PHP est une table de hachage de ce genre, avec en plus une liste qui garde l'ordre d'insertion (c'est
pourquoi `foreach` rend les clés dans l'ordre où tu les as ajoutées). Les clés entières y sont rangées directement
par leur valeur, les clés textuelles par un hachage. Et comme toute table de hachage, elle peut être attaquée : des
milliers de clés choisies pour tomber dans la même case transforment chaque accès en parcours de liste.

## Combiner les structures

Les vrais problèmes demandent rarement une seule structure. Le tableau de bord en direct de ce ticket en combine
trois : une **file** pour la fenêtre de temps, une **table** pour les compteurs par caméra, un **tas** pour le
classement. Chacune fait l'opération pour laquelle elle est la meilleure.
