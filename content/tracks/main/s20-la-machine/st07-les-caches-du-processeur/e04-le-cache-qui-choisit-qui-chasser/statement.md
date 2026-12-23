## Ticket SIL-1874 · Le cache qui choisit qui chasser

Le simulateur à une place annonce des défauts que la vraie machine ne fait pas : ses caches ont plusieurs voies. Écris un simulateur de
cache **associatif**, avec la règle LRU : quand l'ensemble est plein, on chasse la ligne utilisée le moins récemment.

L'en-tête `cache_lru.h` est fourni :

```c
struct cache;                     // annoncée ici, définie par toi

struct statistiques {
    size_t touches;
    size_t defauts;
    size_t evictions;
};

struct cache *cache_creer(size_t nb_ensembles, size_t nb_voies, size_t taille_ligne);
void cache_detruire(struct cache *c);
bool cache_acceder(struct cache *c, uint64_t adresse);
bool cache_contient(const struct cache *c, uint64_t adresse);
struct statistiques cache_statistiques(const struct cache *c);
```

La ligne `struct cache;` annonce la structure sans dire ce qu'elle contient. C'est toi qui la **définis**, en haut de `cache_lru.c`, avec les
champs de ton choix : `struct cache { … };`. Les autres fichiers ne manipulent que son adresse, et tu peux changer d'avis sans les toucher.

- `cache_creer` rend un cache vide, tous compteurs à zéro. Il a `nb_ensembles` ensembles de `nb_voies` lignes, chacune de `taille_ligne`
  octets. Si l'un des trois nombres vaut 0, ou si la mémoire manque, elle rend `NULL` et ne laisse aucun bloc derrière elle. Comme à
  l'exercice précédent, le simulateur ne garde pas les octets lus.
- `cache_acceder` simule la lecture d'un octet. Le découpage de l'adresse est celui du cours. Elle rend `true` pour une touche et `false`
  pour un défaut. Après un défaut, le bloc est dans le cache :
  - s'il restait une place vide dans son ensemble, il la prend, et personne n'est chassé ;
  - sinon, il remplace la ligne de cet ensemble dont le dernier accès est le plus ancien. C'est une **éviction**.
- `cache_statistiques` rend les compteurs depuis la création. Une éviction compte aussi comme un défaut.
- `cache_contient` dit si l'octet est dans le cache en ce moment. C'est un simple regard, pas un accès : elle ne change ni les compteurs,
  ni l'ordre des prochaines évictions.
- `cache_detruire` rend toute la mémoire du cache. Avec `NULL`, elle ne fait rien.

Un cache à correspondance directe est le cas `nb_voies` = 1, et un cache pleinement associatif le cas `nb_ensembles` = 1 : ton code doit
marcher pour les deux, sans cas particulier. Les tests ne créent pas plus de 4 096 lignes, et font au plus un million d'accès.
