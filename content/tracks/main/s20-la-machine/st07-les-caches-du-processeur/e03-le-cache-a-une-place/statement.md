## Ticket SIL-1873 · Le cache à une place

L'équipe veut prévoir les défauts de ses boucles sans les compter à la main. Première version : un cache **à correspondance directe**,
une seule ligne par ensemble. Le simulateur ne garde pas les octets, seulement ce qui dit quel bloc est présent.

L'en-tête `cache_direct.h` est fourni. Voici ses structures :

```c
struct ligne {                    // la seule ligne d'un ensemble
    bool valide;                  // faux tant que rien n'y a été chargé
    uint64_t etiquette;
};

struct cache {
    size_t nb_ensembles;          // une puissance de deux
    size_t taille_ligne;          // en octets, une puissance de deux
    struct ligne *lignes;         // tableau de nb_ensembles lignes : lignes[e] est celle de l'ensemble e
    size_t touches;               // compteurs, tenus à jour par acceder
    size_t defauts;
};

struct morceaux {                 // une adresse découpée
    uint64_t etiquette;
    size_t ensemble;
    size_t decalage;
};
```

`cache_creer` et `cache_detruire` sont déjà écrites dans ton fichier : lis-les, elles montrent dans quel état commence un cache. Écris
les trois autres :

- `struct morceaux decouper(const struct cache *c, uint64_t adresse)` rend l'étiquette, le numéro d'ensemble et le décalage de cette
  adresse. Elle ne change pas le cache.
- `bool acceder(struct cache *c, uint64_t adresse)` simule la lecture d'un octet. Elle rend `true` pour une touche et `false` pour un
  défaut, et ajoute 1 au bon compteur. Après un défaut, la ligne qui contient l'adresse est dans le cache, à la place de l'ancienne.
- `size_t lire_zone(struct cache *c, uint64_t adresse, size_t taille)` simule la lecture de `taille` octets qui se suivent, à partir de
  `adresse`. Elle fait **un seul** accès par ligne touchée, dans l'ordre des adresses, et rend le nombre de défauts de cette lecture.
  Une zone n'est pas forcément rangée au début d'une ligne : 4 octets à partir de l'adresse 14 touchent deux lignes de 16 octets. Une
  zone de taille 0 ne fait aucun accès et rend 0.

Les adresses utilisent les 64 bits de `uint64_t`. La fin d'une zone ne dépasse jamais la plus grande adresse.
