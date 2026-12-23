## Ticket SIL-1815 · Le simulateur du P8

L'équipe écrit déjà des programmes pour le P8, mais la première plaquette n'arrive que dans trois mois. Écris la classe `P8`, un
simulateur qui se comporte exactement comme le futur processeur. Le tableau des instructions est celui du cours ; tu en as besoin sous
les yeux.

**La machine.** Quatre registres de 8 bits, un compteur `pc` de 8 bits, un indicateur `z`, 256 octets de mémoire. Dans ta classe, un
octet est un `int` entre 0 et 255.

- `new P8(programme)` reçoit un `int[]`, un octet par case. Tout est à zéro au départ et le programme est copié à partir de l'adresse
  0. Un programme de plus de 256 octets, ou qui contient une valeur hors de 0 à 255, lève `IllegalArgumentException`. Un programme vide
  est accepté. Modifier le tableau après la construction ne change pas la machine.
- `registre(i)`, pour i de 0 à 3, et `memoire(adresse)`, pour une adresse de 0 à 255, rendent un octet. `pc()` rend le compteur,
  `z()` rend l'indicateur sous forme de `boolean`.
- `arretee()` dit si la machine a exécuté un `ARRET`.

**L'exécution.** `executer(limite)` enchaîne les tours jusqu'à un `ARRET`, sans dépasser `limite` tours. Elle rend le nombre
d'instructions exécutées pendant cet appel, `ARRET` compris.

- Si la limite est atteinte, la machine n'est pas arrêtée : un autre appel à `executer` reprend exactement où elle en était.
- Si la machine est déjà arrêtée, `executer` ne fait rien et rend 0.
- Une limite de 0 rend 0. Une limite négative lève `IllegalArgumentException`.

**Un tour.** Le premier octet est à l'adresse `pc`, le second à l'adresse suivante ; après l'adresse 255 vient l'adresse 0. `pc` avance
de 2 pendant la lecture, donc **avant** l'exécution, même pour `ARRET`. Un champ qui ne sert pas à l'instruction (a, b ou n) est
ignoré, quelle que soit sa valeur : `0F 7B` est un `ARRET`. Les calculs et `pc` rebouclent modulo 256.

**Une instruction inconnue** (codes E et F) lève `InstructionInconnueException`. Cette classe est fournie, avec un constructeur
`InstructionInconnueException(int adresse, int octet)` : l'adresse de l'instruction fautive et son premier octet. Les registres, `z` et
la mémoire restent comme ils étaient avant cette instruction. Ce que vaut `pc` après l'exception n'est pas précisé.

**Un programme pour essayer**, à dérouler à la main avant de coder. Il parcourt trois octets de mémoire et en fait la somme :

```text
adresse  octets
   0     14 14   CHARGER r1, 20        r1 = adresse de la prochaine donnée
   2     18 03   CHARGER r2, 3         r2 = nombre de données restantes
   4     AD 00   LIRE_PAR r3, [r1]
   6     53 00   AJOUTER r0, r3
   8     1C 01   CHARGER r3, 1
  10     57 00   AJOUTER r1, r3
  12     6B 00   SOUSTRAIRE r2, r3
  14     90 12   SAUTER_ZERO 18
  16     80 04   SAUTER 4
  18     00 00   ARRET
  20     05 07 1E                      les données : 5, 7 et 30
```

Il s'arrête après 23 instructions, avec 42 dans `r0`.
