## Ticket SIL-1863 · Comparer en assembleur

Le banc compare des mesures des millions de fois par seconde. L'équipe veut écrire elle-même les trois comparaisons les plus
utilisées. Complète `comparer.s`, déjà lié aux tests. Vues du C, les fonctions s'annoncent ainsi :

```c
int64_t maximum(int64_t a, int64_t b);
int64_t absolue(int64_t x);
uint32_t maximum_naturels(uint32_t a, uint32_t b);
```

1. `maximum` rend le plus grand des deux nombres **signés**.
2. `absolue` rend x sans son signe : 7 pour 7, 7 pour −7, 0 pour 0. Elle n'est jamais appelée avec le plus petit des
   `int64_t`, dont l'opposé ne tient pas sur 64 bits.
3. `maximum_naturels` rend le plus grand de deux nombres **non signés de 32 bits**. Comme le veut la convention d'appel, les
   32 bits hauts des registres reçus peuvent contenir n'importe quoi : ils ne doivent rien changer au résultat.

Les tests vérifient aussi que chaque fonction rend intacts les registres préservés.

Deux conseils pratiques. Les étiquettes d'un fichier doivent être toutes différentes : c'est pour cela que celles du départ
portent le nom de leur fonction. Et garde la dernière ligne du fichier telle quelle.
