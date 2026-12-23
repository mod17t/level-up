## Ticket SIL-1864 · Les mesures au-dessus du seuil

Le banc range ses mesures dans un tableau de `int32_t`, et peut en recevoir des millions. Écris en assembleur les deux
parcours que le rapport utilise :

```c
int64_t somme_mesures(const int32_t *t, size_t n);
size_t compter_au_dessus(const int32_t *t, size_t n, int32_t seuil);
```

1. `somme_mesures` rend la somme des `n` cases. Chaque case est un nombre **signé de 32 bits**, mais la somme est calculée et
   rendue sur **64 bits** : elle peut dépasser largement ce que contient un `int32_t`.
2. `compter_au_dessus` rend le nombre de cases **strictement** plus grandes que `seuil`, au sens des nombres signés.

Pour les deux :

- un tableau vide (`n` = 0) donne 0. L'adresse peut alors être `NULL` : ne lis aucune case ;
- aucune case n'est lue en dehors des `n` premières ;
- les 32 bits hauts du registre qui contient `seuil` peuvent contenir n'importe quoi ;
- les registres préservés sont rendus intacts.
