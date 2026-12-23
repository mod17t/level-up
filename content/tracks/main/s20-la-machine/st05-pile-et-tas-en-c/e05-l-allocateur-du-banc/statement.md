## Ticket SIL-1854 · L'allocateur du banc

L'enregistreur tournera sur une carte sans `malloc` : elle offre seulement une zone d'octets de taille fixe. Écris dans `zone.c`
l'allocateur qui la gère. Toutes ses notes se rangent **dans la zone elle-même** ou dans la `struct zone`.

```c
#define ALIGNEMENT 16

/* Une zone d'octets et de quoi la gérer. Aucun test ne lit ces champs : utilise-les comme tu veux. */
struct zone {
    unsigned char *debut;
    size_t taille;
    void *premier;
    size_t compte;
};

void zone_init(struct zone *z, void *octets, size_t taille);
void *zone_allouer(struct zone *z, size_t taille);
void zone_rendre(struct zone *z, void *bloc);
```

### Le contrat

**`zone_init`** prépare une zone de `taille` octets à partir de l'adresse `octets`. L'adresse peut être quelconque, pas forcément un
multiple de 16, et la taille aussi, même 0. Le contenu de la zone et de `*z` est quelconque avant l'appel.

**`zone_allouer`** rend l'adresse d'un bloc d'au moins `taille` octets, au contenu quelconque, ou `NULL`.

- L'adresse est un multiple de 16. Le bloc tient tout entier dans la zone et ne partage aucun octet avec un autre bloc en service.
- Une demande de 0 octet, ou d'une taille que la zone ne peut pas satisfaire, rend `NULL`. La taille peut être énorme, jusqu'à `SIZE_MAX`.
- **La promesse.** Appelle « espace libre » une suite d'octets de la zone dont aucun n'appartient aux octets demandés d'un bloc en
  service. Si un espace libre d'un seul tenant compte au moins `taille + 160` octets, la demande **réussit**.

**`zone_rendre`** rend un bloc obtenu de cette zone. `zone_rendre(z, NULL)` ne fait rien. L'appelant garantit qu'il ne rend pas deux fois
le même bloc.

Enfin, l'allocateur n'écrit jamais hors de la zone, ne change jamais le contenu d'un bloc en service, et n'utilise aucune variable
globale : un programme peut avoir plusieurs zones. Les 160 octets sont une marge large pour tes en-têtes et tes arrondis. Leur format est libre,
comme la façon de choisir un bloc.

### Un chemin en quatre étapes

Chaque étape a ses tests visibles. Fais-les passer avant d'aller plus loin.

1. **Un seul bloc.** Décide ce que contient un en-tête et combien d'octets il occupe. Dans `zone_init`, trouve la première position
   où ranger un en-tête, et traite le cas d'une zone trop petite. Dans `zone_allouer`, refuse ce qui ne tient pas ; sinon, donne toute
   la zone. Vérifie les adresses sur papier, avec une zone qui commence à 1005 et qui compte 100 octets.
2. **La découpe.** Quand le bloc choisi est plus grand que nécessaire, fais du reste un nouveau bloc libre. Que faire quand le reste ne
   peut même pas contenir un en-tête ?
3. **Le retour.** À partir de l'adresse reçue, retrouve l'en-tête et marque le bloc libre. `zone_allouer` doit pouvoir le redonner.
4. **La fusion.** Deux blocs libres voisins doivent n'en faire qu'un, dans quelque ordre qu'on les ait rendus. Le voisin d'après se trouve
   facilement ; pour celui d'avant, un parcours depuis le début de la zone suffit.

Un parcours complet à chaque appel est accepté : les zones des tests comptent au plus quelques centaines de blocs.

**Pour déboguer.** ASan ne connaît pas tes blocs : pour lui, la zone est un seul grand bloc. Une petite fonction qui parcourt la zone et affiche
chaque en-tête (position, taille, libre ou pris) avec `printf` te montrera la première incohérence. UBSan, lui, signale une « adresse mal
alignée » quand un en-tête est mal placé.
