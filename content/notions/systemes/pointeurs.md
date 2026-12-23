---
title: Pointeurs, tableaux et chaînes en C
level: 4
kind: conceptual
minutes: 8
summary: Un pointeur contient une adresse ; tableaux, chaînes et passage par adresse en découlent, et le C ne vérifie jamais que l'on reste dans les limites.
seeAlso: [systemes.langage-c, systemes.entiers-machine, systemes.pile-et-tas, algo.two-pointers]
---
## L'idée

La mémoire est une rangée d'octets numérotés. Une adresse est un de ces numéros, et un **pointeur** est une variable qui contient
une adresse. Son type dit ce que l'on trouve à cet endroit : `int32_t *p` mène à un entier de 4 octets.

| Écriture | Sens |
|---|---|
| `&x` | l'adresse de x |
| `*p` | la case que p désigne |
| `p + k` | l'adresse située k **éléments** plus loin |
| `p[k]` | la même chose que `*(p + k)` |
| `p->champ` | la même chose que `(*p).champ` |
| `*p++` | rend la case, puis avance p |
| `(*p)++` | augmente la case |

## Modifier une variable de l'appelant

Un argument est toujours copié. Pour écrire chez l'appelant, on reçoit l'adresse de sa variable :

```c
bool lire_tension(int32_t *tension);     // rend true si la tension a été rangée dans *tension
```

`const int32_t *t` annonce que la fonction lit sans modifier.

## Les tableaux

`int32_t t[5]` réserve 20 octets d'un seul tenant. Passé à une fonction, `t` devient l'adresse de sa première case : la taille
se perd, et `sizeof t` y vaut 8. On passe donc toujours la longueur, et la boucle va de 0 à n − 1.

## Les chaînes

Un tableau de `char` fini par `'\0'`. « P8 » a 2 caractères et prend 3 octets. La longueur se découvre en parcourant le texte.
`==` compare des adresses ; le contenu se compare caractère par caractère, ou avec `strcmp`.

## Sortir des limites

C'est un comportement indéfini : le C n'arrête pas le programme. Il peut lire la donnée voisine, l'écraser, planter plus tard, ou
sembler marcher. Les outils comme **ASan** arrêtent le programme à l'accès fautif et donnent la ligne.

## Lire des octets venus d'ailleurs

- Vérifier qu'un octet existe **avant** de le lire, avec une soustraction qui ne peut pas passer sous zéro.
- Se méfier de toute longueur écrite dans les données : elle peut mentir.
- Reconstruire un entier par décalages, selon le boutisme du format, au lieu de convertir l'adresse.

## Les pièges

- `n - 1` avec un `size_t` nul donne un nombre énorme.
- Oublier la case du zéro final.
- Copier un tableau dans lui-même sans regarder si les morceaux se chevauchent.
- Garder l'adresse d'une variable qui n'existe plus.
