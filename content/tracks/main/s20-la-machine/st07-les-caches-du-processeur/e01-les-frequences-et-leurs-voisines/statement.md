## Ticket SIL-1871 · Exemple commenté : les fréquences et leurs voisines

Le banc additionne les fréquences de 1 000 puces. Les lignes de cache font 64 octets, le cache est vide au départ, et chaque tableau
commence au début d'une ligne. Voici deux façons de ranger les mêmes données.

```c
struct puce {                         // 4 champs de 4 octets : 16 octets
    int32_t id;
    int32_t mhz;
    int32_t mv;
    int32_t degres;
};

struct puce puces[1000];              // version A : un tableau de structures
int32_t mhz[1000];                    // version B : un tableau par champ (ici, celui des fréquences)

for (size_t i = 0; i < 1000; i++) total += puces[i].mhz;      // version A
for (size_t i = 0; i < 1000; i++) total += mhz[i];            // version B
```

**La version A.** La mémoire contient `id mhz mv degres id mhz mv degres …`.

1. `puces[0].mhz` est à l'octet 4 : défaut. Le cache charge les octets 0 à 63, c'est-à-dire les puces 0, 1, 2 et 3.
2. `puces[1].mhz` est à l'octet 20 : touche. `puces[2].mhz`, à l'octet 36, et `puces[3].mhz`, à l'octet 52 : touches.
3. `puces[4].mhz` est à l'octet 68 : défaut. Et ainsi de suite, un défaut toutes les 4 puces.

Total : 1 000 / 4 = **250 défauts**.

**La version B.** La mémoire contient `mhz mhz mhz mhz …`.

1. `mhz[0]` est à l'octet 0 : défaut. Le cache charge les octets 0 à 63, c'est-à-dire 64 / 4 = 16 fréquences.
2. `mhz[1]` à `mhz[15]` : 15 touches.
3. `mhz[16]` est à l'octet 64 : défaut.

Total : 1 000 / 16 = 62,5, donc **63 défauts**. La dernière ligne ne sert qu'à moitié, mais elle est chargée.

Les deux boucles font 1 000 lectures et 1 000 additions. La seconde charge quatre fois moins de lignes, parce que chaque ligne ne
contient que des données utiles.
