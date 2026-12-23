## Le pont avec ce que tu connais

À l'étape 6, `mov eax, [rdi]` lisait la mémoire en une ligne, comme si c'était gratuit. Ce ne l'est pas. Le processeur sait faire
plusieurs additions pendant un seul **cycle** (un top d'horloge, étape 1), mais une lecture en mémoire centrale en demande des
centaines. Il garde donc près de lui une copie des octets récents : le **cache**. L'idée est celle d'un cache Web ou d'une table de
mémoïsation, faite en matériel, sans que ton programme le demande.

| Où se trouve la donnée | Taille courante | Temps d'accès, en cycles |
|---|---|---|
| un registre | quelques dizaines de valeurs | environ 1 |
| cache L1 | quelques dizaines de Kio | environ 5 |
| cache L2 | de 256 Kio à quelques Mio | environ 15 |
| cache L3 | des dizaines de Mio | environ 50 |
| mémoire centrale | des Gio | 200 et plus |

Ce sont des ordres de grandeur : ils changent d'une machine à l'autre. Le C ne parle pas des caches ; ils ne changent jamais le
résultat, seulement le temps. Dans cette étape, on ne chronomètre rien : on **compte** les accès, et le compte est toujours le même.

## Des lignes, pas des octets

Le cache ne copie jamais un octet seul. La mémoire est découpée en blocs de taille fixe, souvent 64 octets, et le cache copie un bloc
entier : une **ligne**. Si l'octet demandé est déjà là, c'est une **touche**. Sinon, c'est un **défaut** : toute la ligne est
chargée, et la lecture suivante d'une case voisine sera une touche.

Un cache est donc efficace quand le programme a de la **localité** :

- **temporelle** : la donnée lue sera bientôt relue (un compteur, un total) ;
- **spatiale** : la donnée voisine sera bientôt lue (la case suivante d'un tableau).

Lire 1 000 `int` voisins, c'est lire 4 000 octets : 4 000 / 64 = 62,5, donc au moins 63 lignes et 63 défauts pour 1 000 lectures.
Avec une liste chaînée, les maillons sont dispersés : presque chacun peut coûter un défaut, jusqu'à 1 000 pour le même travail.

## Où ranger une ligne : étiquette, ensemble, décalage

Chercher dans tout le cache serait trop lent. Chaque ligne a donc une place imposée, un **ensemble**, calculée à partir de son adresse.
Prenons un cache minuscule : 4 ensembles, une ligne par ensemble, des lignes de 16 octets. Pour l'adresse 72 :

```text
bloc     = 72 / 16 = 4                         décalage  = 72 % 16 = 8       la place dans la ligne
ensemble =  4 % 4  = 0                         étiquette =  4 / 4  = 1       pour savoir quel bloc est là
```

Les blocs 0, 4, 8, 12… vont tous dans l'ensemble 0 : l'**étiquette** (*tag*) dit lequel y est en ce moment. Un bit **valide** dit s'il
y a quelque chose. Comme les tailles sont des puissances de deux, le matériel ne divise pas : il découpe les bits de l'adresse.

```text
72 =  0 1    0 0    1 0 0 0
      étiq.  ens.   décalage          16 octets par ligne : 4 bits ;  4 ensembles : 2 bits
```

Déroulons une suite de lectures, cache vide au départ :

| Adresse | Bloc | Ensemble | Étiquette | Résultat |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | défaut : l'ensemble 0 est vide |
| 4 | 0 | 0 | 0 | touche : même bloc |
| 20 | 1 | 1 | 0 | défaut |
| 64 | 4 | 0 | 1 | défaut : le bloc 4 prend la place du bloc 0 |
| 8 | 0 | 0 | 0 | défaut : le bloc 0 vient d'être chassé |
| 28 | 1 | 1 | 0 | touche |

Total : 2 touches, 4 défauts. L'ensemble 0 a vu passer deux blocs à tour de rôle alors que les ensembles 2 et 3 étaient vides.

## Plusieurs voies, et qui chasser

Ce cache est **à correspondance directe** : une seule place par ensemble. Un cache **associatif à N voies** en offre N. À taille égale,
4 lignes en 2 ensembles de 2 voies : les blocs 0 et 4 vont encore dans l'ensemble 0, mais y tiennent ensemble. La même suite
donne alors 3 touches et 3 défauts. S'il n'y a qu'un ensemble, une ligne va n'importe où : le cache est **pleinement associatif**.

Quand l'ensemble est plein, il faut une **éviction**. La règle **LRU** (*least recently used*) chasse la ligne utilisée **le moins
récemment**, c'est-à-dire celle dont le dernier accès est le plus ancien, pas la plus ancienne arrivée. Avec 2 voies et les blocs A, B,
A, C : quand C arrive, A est arrivé avant B mais vient de resservir ; on chasse B.

## Pourquoi un défaut

- **Obligatoire** : la toute première lecture du bloc. Aucun cache ne l'évite.
- **De capacité** : le programme se sert de plus de lignes que le cache n'en contient.
- **De conflit** : il y avait de la place ailleurs, mais trop de blocs visent le même ensemble. Un cache pleinement associatif de même
  taille ne l'aurait pas.

## Compter les défauts d'une boucle

En C, un tableau à deux dimensions est rangé ligne par ligne. On range souvent une matrice de n colonnes dans un tableau simple : la
case (i, j) est `t[i * n + j]`. Prenons 8 × 8 `int` à partir de l'adresse 0, dans notre petit cache : une ligne contient 4 `int`.

```c
for (size_t i = 0; i < 8; i++)          for (size_t j = 0; j < 8; j++)
    for (size_t j = 0; j < 8; j++)          for (size_t i = 0; i < 8; i++)
        s += t[i * 8 + j];                      s += t[i * 8 + j];
```

- **À gauche**, on lit des voisins : un défaut, puis trois touches. 64 lectures / 4 = **16 défauts**.
- **À droite**, on avance de 8 `int`, donc de 32 octets : jamais deux lectures de suite dans la même ligne. La première colonne lit les
  blocs 0, 2, 4, 6, 8, 10, 12, 14, qui se chassent l'un l'autre dans les ensembles 0 et 2. Quand la deuxième colonne redemande le bloc 0,
  il n'est plus là. **64 défauts**, quatre fois plus, pour la même somme.

Avec un cache de 8 lignes, la boucle de droite fait encore 64 défauts en correspondance directe (8 blocs dans 4 ensembles : des
conflits), mais 16 si le cache est pleinement associatif. Avec des lignes de 64 octets, l'écart irait de 1 à 16.

Premier remède : **échanger les boucles**, si le résultat reste le même.

## Traiter par blocs

Échanger ne suffit pas toujours. On compare chaque mesure de `a` à chaque mesure de `b` : 32 `int` chacun, soit 8 lignes chacun, avec un
cache pleinement associatif de 4 lignes.

```c
for (size_t i = 0; i < 32; i++)                      // version simple
    for (size_t j = 0; j < 32; j++)
        comparer(a[i], b[j]);
```

`b` est relu 32 fois et ne tient pas : 32 × 8 défauts, plus 8 pour `a`, soit **264**. En échangeant les boucles, c'est `a` qui est
relu 32 fois : 264 aussi. On découpe alors `b` en morceaux de 8 `int` (2 lignes), et on finit tout le travail d'un morceau avant de
passer au suivant :

```c
for (size_t debut = 0; debut < 32; debut += 8)       // par blocs
    for (size_t i = 0; i < 32; i++)
        for (size_t j = debut; j < debut + 8; j++)
            comparer(a[i], b[j]);
```

Pour chaque morceau : 2 défauts pour `b`, qui reste ensuite dans le cache, et 8 pour relire `a`. En tout 4 × (2 + 8) = **40 défauts**. Les
mêmes 1 024 comparaisons, dans un autre ordre. La taille du bloc se choisit : trop grande, il ne tient plus dans le cache (272 défauts
avec des morceaux de 16) ; trop petite, on relit `a` trop souvent (72 avec des morceaux de 4). Si la longueur n'est pas un multiple du
bloc, le dernier morceau est plus court : la boucle s'arrête au plus petit de `debut + 8` et de la longueur.
