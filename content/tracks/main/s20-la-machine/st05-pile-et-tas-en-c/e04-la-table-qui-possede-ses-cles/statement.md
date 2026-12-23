## Ticket SIL-1853 · La table qui possède ses clés

L'enregistreur associe à chaque nom de sonde sa dernière tension. La version actuelle garde l'adresse du nom reçu, puis
l'appelant réutilise son tampon : toutes les clés changent d'un coup. Écris dans `table.c` une table de hachage chaînée
(saison 8) qui **possède** ses clés. L'en-tête annonce :

```c
struct table;              /* type incomplet : ses champs sont décrits dans table.c */

struct table *table_creer(size_t cases);
bool table_mettre(struct table *t, const char *cle, int32_t valeur);
bool table_lire(const struct table *t, const char *cle, int32_t *valeur);
bool table_retirer(struct table *t, const char *cle);
size_t table_taille(const struct table *t);
void table_detruire(struct table *t);

uint32_t hacher(const char *cle);      /* fournie : la case de cle est hacher(cle) % nombre de cases */
```

Le nombre de cases (au moins 1) est choisi à la création et ne change plus : pas de redimensionnement. Plusieurs clés peuvent tomber
dans la même case. Le code de départ propose des structures ; tu peux en choisir d'autres.

- **`table_creer`** rend une table vide, ou `NULL` si la mémoire manque.
- **`table_mettre`** associe la valeur à la clé et rend `true`.
  - Pour une clé absente, la table range **sa propre copie** du texte : l'appelant peut ensuite modifier ou libérer le sien. Si la
    mémoire manque, elle rend `false` et la table reste comme avant.
  - Pour une clé présente, elle remplace la valeur. Cela réussit **toujours**, même quand il n'y a plus de mémoire.
- **`table_lire`** range la valeur de la clé dans `*valeur` et rend `true`. Si la clé est absente, elle rend `false` et ne touche
  pas à `*valeur`.
- **`table_retirer`** retire la clé, rend sa mémoire, et rend `true`. Si la clé est absente, elle rend `false`. Comme `table_lire`, elle
  ne demande aucune mémoire.
- **`table_taille`** rend le nombre de clés présentes.
- **`table_detruire`** rend toute la mémoire de la table. `table_detruire(NULL)` ne fait rien.

Une clé est un texte quelconque, le texte vide compris, jamais `NULL`. Deux clés sont égales quand elles ont le même contenu.

**Les pannes de mémoire.** `table.h` inclut `<stdlib.h>`, puis remplace `malloc`, `calloc` et `realloc` par des versions surveillées. Tu les
appelles comme d'habitude, mais les tests cachés peuvent faire échouer n'importe laquelle de tes demandes, une à la fois. Rien
ne doit fuir, même dans ce cas.
