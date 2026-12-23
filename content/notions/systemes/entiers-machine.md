---
title: Les entiers de taille fixe
level: 4
kind: conceptual
minutes: 8
summary: "Un entier machine a un nombre fixe de bits : non signé, il reboucle ; signé, son bit le plus haut compte en négatif et un dépassement est indéfini en C. Les conversions changent la lecture, pas les bits."
seeAlso: [algo.bits, systemes.langage-c, systemes.flottants, maths.arithmetique-modulaire]
---
## Les mêmes bits, deux lectures

Sur 4 bits, les poids sont 8, 4, 2, 1 en non signé, et **−8**, 4, 2, 1 en signé (complément à deux).

| Bits | Hexadécimal | Non signé | Signé |
|---|---|---|---|
| `0101` | `5` | 5 | 5 |
| `0111` | `7` | 7 | 7 |
| `1000` | `8` | 8 | −8 |
| `1011` | `B` | 11 | −8 + 3 = −5 |
| `1111` | `F` | 15 | −1 |

L'opposé : inverser les bits, ajouter 1. 5 = `0101` → `1010` → `1011` = −5. L'addition se fait avec le même circuit dans
les deux lectures : `1011` + `0101` donne `0000`, retenue perdue.

## Les bornes

| Type | Minimum | Maximum |
|---|---|---|
| `uint8_t` | 0 | 255 (`0xFF`) |
| `int8_t` | −128 (`0x80`) | 127 (`0x7F`) |
| `uint32_t` | 0 | 4 294 967 295 (`0xFFFFFFFF`) |
| `int32_t` | −2 147 483 648 (`0x80000000`) | 2 147 483 647 (`0x7FFFFFFF`) |

Il y a un négatif de plus que de positifs : `-INT32_MIN` n'existe pas en 32 bits.

## Déborder

- **Non signé** : le C garantit le retour à zéro, modulo 2ⁿ. `0u - 1u` vaut 4 294 967 295.
- **Signé** : comportement indéfini. On compare **avant** de calculer, avec un calcul qui ne déborde pas lui-même :

```c
if (stock > INT32_MAX - 500) {
    return INT32_MAX;          // stock + 500 ne tiendrait pas
}
return stock + 500;
```

L'autre solution est de calculer dans un type plus large : `(int64_t) a * b`, conversion **avant** l'opération.

## Convertir

- Plus petit que `int` : converti en `int` avant tout calcul. Avec `uint8_t x = 0x0F;`, `~x` vaut −16, pas 240.
- Vers un type plus étroit : seuls les bits du bas restent. 300 dans un `uint8_t` donne 44.
- Vers un type plus large : la valeur est gardée ; un négatif est complété à gauche par des 1 (extension de signe).
- `int32_t` avec `uint32_t` : tout passe en non signé, donc `-1 < 1u` est faux. gcc avertit avec `-Wextra`.

## Les champs de bits

```c
uint32_t trois_bits = (registre >> 4) & 7;                    // lire 3 bits à partir du bit 4
registre = (registre & ~(7u << 4)) | ((valeur & 7) << 4);     // les remplacer par valeur
```

Le masque de k bits est `(1u << k) - 1`, pour k entre 0 et 31. Décaler un `uint32_t` de 32 rangs ou plus est indéfini. Sur
un entier signé négatif, `>>` recopie le bit de signe avec gcc, et `<<` est indéfini : garde les bits dans des types non
signés.
