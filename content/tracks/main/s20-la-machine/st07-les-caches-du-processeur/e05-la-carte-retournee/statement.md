## Ticket SIL-1875 · La carte retournée

Le banc range la carte d'une plaquette ligne par ligne : la mesure de la ligne i et de la colonne j est à la case `i * colonnes + j`.
Deux traitements sont justes, mais trop lents : la **somme de chaque colonne**, et la **transposition**, qui range la même carte
colonne par colonne. Réécris-les pour qu'ils donnent le même résultat avec beaucoup moins de défauts de cache.

**La mémoire simulée.** Aucun chronomètre ici : tes deux fonctions lisent et écrivent une mémoire de cases `int32_t` à travers un cache
simulé, qui compte ses défauts. L'en-tête `memoire.h` fournit :

```c
int32_t lire(struct memoire *m, size_t i);                  // rend la case numéro i
void ecrire(struct memoire *m, size_t i, int32_t valeur);   // range valeur dans la case numéro i
```

Le cache est vide au départ. Il est pleinement associatif, avec la règle LRU : **32 lignes de 16 cases**. La case i est dans le bloc
i / 16. Une écriture passe par le cache comme une lecture : si la ligne n'y est pas, c'est un défaut et elle est chargée.

**Les deux fonctions**, dont une version trop lente est dans ton fichier :

- `sommes_par_colonne(m, carte, totaux, lignes, colonnes)` : la carte commence à la case `carte`. Range dans la case `totaux + j` la somme
  de la colonne j, pour chaque j. Au départ, les cases des totaux contiennent **n'importe quoi**. Les sommes tiennent dans un `int32_t`.
- `transposer(m, source, destination, lignes, colonnes)` : range la mesure (i, j) de la source, prise à la case
  `source + i * colonnes + j`, dans la case `destination + j * lignes + i`. La source ne change pas.

Une carte peut avoir une seule ligne, une seule colonne, ou aucune case. Avec 0 ligne et au moins une colonne, chaque somme vaut 0.
La carte, les totaux et la destination ne se recouvrent jamais, et rien d'autre ne doit être modifié.

**Le seuil.** Chaque ligne de cache que tu touches coûte au moins un défaut : c'est le minimum. Quand chaque tableau commence au début
d'une ligne de cache, tu as droit à **1,5 fois ce minimum** :

| | Cases à lire et à écrire | Lignes de cache, donc minimum | Seuil | Version de départ |
|---|---|---|---|---|
| sommes, carte de 64 × 64 | 4 096 + 64 | 256 + 4 = 260 | 390 | 4 160 |
| transposition, carte de 64 × 64 | 4 096 + 4 096 | 256 + 256 = 512 | 768 | 4 352 |

La même règle est vérifiée sur d'autres cartes, carrées ou non, dont les deux dimensions sont prises parmi 16, 32, 64 et 128. Pour les
autres dimensions, seul le résultat compte.

**Une dernière règle pour `transposer`.** Un processeur n'a que quelques registres. À tout moment, ta fonction ne doit pas avoir plus de
**16 nombres** lus et pas encore écrits. Copier toute la carte dans un tableau à toi reviendrait à cacher des accès à la mémoire.
