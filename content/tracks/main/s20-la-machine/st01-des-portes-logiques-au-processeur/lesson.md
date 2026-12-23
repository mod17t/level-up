## Le pont avec ce que tu connais

En PHP et en Java, tu écris `$a && !$b` et `x + y` sans te demander qui fait le travail. À la saison 14, tu as écrit des
**tables de vérité** ; à la saison 17, tu as vu qu'un entier est une suite de **bits**. Cette étape relie les deux : un calcul
sur des bits est un circuit, et un circuit se décrit par une table. Aucun matériel : on le simule en Java. Dans un circuit, on
note 0 pour faux et 1 pour vrai.

## Une seule brique : la porte NON-ET

Une **porte** est un petit composant : des fils d'entrée, un fil de sortie. La sortie est toujours recalculée à partir des
entrées. La porte **NON-ET** calcule « non (a et b) » : sa sortie vaut 0 dans un seul cas, quand les deux entrées valent 1.

| a | b | NON-ET(a, b) |
|---|---|---|
| 0 | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Elle suffit à tout construire. Relie le même fil aux deux entrées : seules les lignes 0-0 et 1-1 de la table peuvent servir, et
la sortie est le contraire de l'entrée. C'est la porte NON. Un NON derrière un NON-ET redonne ET. Un fil peut alimenter plusieurs
portes ; en Java, un fil est une variable `boolean` et une porte est un appel de méthode.

```text
        ┌─────────┐                       ┌─────────┐       ┌─────────┐
a ──┬───┤         │                 a ────┤         │   ┌───┤         │
    │   │ NON-ET  ├── non a               │ NON-ET  ├───┤   │ NON-ET  ├── a et b
    └───┤         │                 b ────┤         │   └───┤         │
        └─────────┘                       └─────────┘       └─────────┘
```

## D'une table à un circuit

Une recette marche pour n'importe quelle table : pour chaque ligne dont la sortie vaut 1, un ET qui reconnaît cette ligne ; puis
un OU qui réunit le tout. Exemple avec « a et b sont égaux », qui vaut 1 pour deux lignes : `(non a) et (non b)` reconnaît la ligne
0-0, `a et b` reconnaît la ligne 1-1. Le circuit est donc `((non a) et (non b)) ou (a et b)`.

Deux autres briques serviront. Le **OU exclusif** vaut 1 quand les entrées sont différentes. Le **sélecteur** est l'aiguillage
des circuits : il recopie `a` si `choix` vaut 0, et `b` si `choix` vaut 1. C'est le `if` du matériel, avec une différence : les
deux entrées sont toujours calculées, et le sélecteur en laisse passer une.

## Additionner

En binaire, chaque colonne vaut le double de sa voisine de droite : 1, 2, 4, 8, 16, 32, 64, 128. Avec 8 bits, on va de 0 à 255.
On pose l'addition comme à l'école, de droite à gauche, avec une retenue : 1 + 1 = 2 s'écrit `10`, donc on pose 0 et on retient 1.
Dans chaque colonne arrivent **trois** bits : celui de a, celui de b et la retenue. Leur total va de 0 à 3 :

| total des trois bits | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| bit posé | 0 | 1 | 0 | 1 |
| retenue suivante | 0 | 0 | 1 | 1 |

Ce circuit s'appelle un **additionneur complet**. On en met huit à la suite, chacun passant sa retenue au suivant. Voici 200 + 100 :

```text
retenues   1 0 0 0 0 0 0 0      la retenue qui arrive dans chaque colonne ; la colonne de gauche en rend encore une
a = 200    1 1 0 0 1 0 0 0      128 + 64 + 8
b = 100    0 1 1 0 0 1 0 0      64 + 32 + 4
total      0 0 1 0 1 1 0 0      32 + 8 + 4 = 44, et la retenue finale vaut 1
```

La retenue finale compte pour 256 : 256 + 44 = 300. Sur 8 bits, elle n'a pas de place : il reste 44, soit 300 **modulo 256**.
Pour **soustraire**, pas besoin d'autre circuit. Inverser tous les bits de b donne 255 − b (chaque 1 de `11111111` perd le bit de
b). Donc a + (b inversé) + 1 = a + 255 − b + 1 = (a − b) + 256. On ajoute le 1 en faisant entrer une retenue de 1 dans la première
colonne. Avec 9 − 5 : 9 + 250 + 1 = 260 = 256 + 4 : résultat 4, retenue finale 1. Avec 5 − 9 : 5 + 246 + 1 = 252, retenue finale 0 :
le « vrai » résultat, −4, ne tient pas, et 252 = 256 − 4. La retenue finale dit donc si a ≥ b.

## Garder une valeur : bascule et horloge

Jusqu'ici, une sortie suit ses entrées. Pour **garder** un bit, on renvoie la sortie d'un sélecteur sur sa propre entrée :

```text
    ┌────────────────────────┐
    │      ┌───────────┐     │
    └── a ─┤           │     │         ecrire = 0 : q est recopié sur lui-même, il ne change plus
           │ SÉLECTEUR ├─────┴── q     ecrire = 1 : q prend la valeur de d
d ───── b ─┤           │
           └─────┬─────┘
              ecrire
```

Il reste un danger : si `d` dépend de `q` (`compteur = compteur + 1`), la valeur tournerait en rond sans s'arrêter. L'**horloge**
évite cela : un signal qui bat régulièrement. Une **bascule** ne regarde `d` qu'à l'instant du battement, le **top**, et ne
bouge plus jusqu'au suivant. Entre deux tops, les portes ont le temps de finir. Huit bascules côte à côte forment un **registre** de
8 bits ; des octets numérotés forment la **mémoire**, et le numéro d'un octet est son **adresse**.

## Le P8

Le P8 a quatre registres de 8 bits (`r0` à `r3`), 256 octets de mémoire, un indicateur `z` et un **compteur** `pc` : l'adresse de la
prochaine instruction. Au départ, tout vaut zéro et le programme est chargé à l'adresse 0. Chaque instruction tient sur deux octets :

```text
octet 1 :  0 1 0 1   0 1   1 0        octet 2 : un nombre n, de 0 à 255 (ignoré s'il ne sert pas)
           code      a     b
```

L'**hexadécimal** écrit un octet avec deux chiffres, un par groupe de 4 bits : 0 à 9, puis A = 10 jusqu'à F = 15. Ici `0101` vaut 5
et `0110` vaut 6 : l'octet s'écrit 56, et `0x56` en Java. Le code 5 est AJOUTER, a = 1, b = 2 : c'est `AJOUTER r1, r2`.

| Code | Texte | Effet |
|---|---|---|
| 0 | `ARRET` | la machine s'arrête |
| 1 | `CHARGER ra, n` | ra ← n |
| 2 | `LIRE ra, [n]` | ra ← mémoire[n] |
| 3 | `ECRIRE ra, [n]` | mémoire[n] ← ra |
| 4 | `COPIER ra, rb` | ra ← rb |
| 5 | `AJOUTER ra, rb` | ra ← ra + rb ; z = (résultat nul) |
| 6 | `SOUSTRAIRE ra, rb` | ra ← ra − rb ; z = (résultat nul) |
| 7 | `ET ra, rb` | ra ← ra & rb ; z = (résultat nul) |
| 8 | `SAUTER n` | pc ← n |
| 9 | `SAUTER_ZERO n` | pc ← n si z vaut 1 |
| A | `LIRE_PAR ra, [rb]` | ra ← mémoire[rb] |
| B | `ECRIRE_PAR ra, [rb]` | mémoire[rb] ← ra |
| C | `APPELER n` | r3 ← adresse de l'instruction suivante ; pc ← n |
| D | `REVENIR` | pc ← r3 |
| E, F | (aucune) | instruction inconnue : erreur |

« ← » se lit « prend la valeur de ». `[n]` désigne l'octet rangé à l'adresse n, et non le nombre n. À chaque **tour**, la machine
**cherche** les deux octets à l'adresse `pc` et avance `pc` de 2 ; elle **décode** (quel code, quels registres, quel nombre) ; puis elle
**exécute** l'effet du tableau. Seuls les codes 5, 6 et 7 changent `z`. Les additions rebouclent modulo 256, y compris celles de `pc`.
Ce programme calcule 3 + 2 + 1 dans `r0` :

```text
adresse  octets  instruction              tour   instruction        r0  r1  r2  z   pc ensuite
   0     10 00   CHARGER r0, 0             1     CHARGER r0, 0       0   0   0  0    2
   2     14 03   CHARGER r1, 3             2     CHARGER r1, 3       0   3   0  0    4
   4     18 01   CHARGER r2, 1             3     CHARGER r2, 1       0   3   1  0    6
   6     51 00   AJOUTER r0, r1            4     AJOUTER r0, r1      3   3   1  0    8
   8     66 00   SOUSTRAIRE r1, r2         5     SOUSTRAIRE r1, r2   3   2   1  0   10
  10     90 0E   SAUTER_ZERO 14            6     SAUTER_ZERO 14      3   2   1  0   12    pas de saut
  12     80 06   SAUTER 6                  7     SAUTER 6            3   2   1  0    6    on recommence
  14     00 00   ARRET                    15     ARRET               6   0   1  1   16
```

Une boucle est donc un saut en arrière. Au tour 13, `r1` tombe à 0 et `z` passe à 1 ; au tour 14, le saut vers 14 est pris.
Le programme et les données sont dans la **même** mémoire. L'octet `14` peut être un début de `CHARGER r1` ou le nombre 20 : ce que
`pc` désigne est exécuté. Un programme qui écrit sur ses propres octets change ce qu'il fera ensuite.

## Lire des bits en Java

Les opérateurs de la saison 17 s'écrivent pareil en Java, avec `0x56` pour 86 : `0x56 >> 4` vaut 5 (les quatre bits hauts),
`(0x56 >> 2) & 3` vaut 1 et `0x56 & 3` vaut 2 (deux bits, car 3 s'écrit `11`). `x & 255` garde les 8 bits bas : c'est x modulo 256,
même pour un `int` négatif, alors que `-4 % 256` donne −4 en Java. `(x & 255) == 0` demande ses parenthèses.
