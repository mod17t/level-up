## Ticket SIL-1843 · Les noms des sondes

Chaque sonde a un nom, rangé dans un petit tableau de taille fixe. Un nom trop long a écrasé la mesure rangée juste
après. Complète `texte.c`, **sans** utiliser `<string.h>` : le but est de voir ce que font ces fonctions. L'en-tête est fourni :

```c
size_t longueur(const char *s);
bool copier(char *destination, size_t capacite, const char *source);
int comparer(const char *a, const char *b);
```

**`longueur`** rend le nombre d'octets avant le zéro final : 3 pour `"U12"`, 0 pour `""`.

**`copier`** copie le texte `source` dans `destination`, qui a `capacite` cases **en tout**, zéro final compris.

- Si `capacite` vaut au moins 1, `destination` contient toujours une chaîne finie par un zéro au retour.
- Si le texte tient en entier avec son zéro final, `copier` rend `true`. Sinon, elle garde le début du texte, autant
  de caractères que possible, et rend `false` : `"sonde"` dans 4 cases donne `"son"`.
- Elle n'écrit rien après le zéro final qu'elle a posé.
- Si `capacite` vaut 0, elle n'écrit rien et rend `false`, même pour un texte vide.

**`comparer`** donne l'ordre de deux textes, comme dans un dictionnaire : un nombre négatif si `a` vient avant `b`, 0 si les
textes sont identiques, un nombre positif si `a` vient après `b`. Seul le signe compte.

- Le premier octet différent décide. Les octets se comparent comme des nombres de 0 à 255 : `"z"` vient avant `"é"`.
- Un texte vient après tous ses débuts : `"U1"` est avant `"U12"`, et `""` est avant tous les autres.

`source`, `s`, `a` et `b` sont des chaînes valables, jamais `NULL`, et `destination` ne chevauche pas `source`. Aucune fonction
ne lit après un zéro final.
