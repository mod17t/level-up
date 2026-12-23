## Exemple commenté : coder 6,5 à la main

Le banc mesure 6,5 volts et range ce nombre dans un `float`. Voici le chemin complet, du nombre aux 32 bits.

**1. Le signe.** 6,5 est positif : bit de signe `0`.

**2. L'écriture en binaire.** 6,5 = 4 + 2 + 1/2, avec les poids 4, 2, 1, puis 1/2 après la virgule :

```text
poids      4  2  1    1/2
6,5   =    1  1  0  ,  1
```

**3. Un seul 1 devant la virgule.** On la glisse de deux rangs vers la gauche, ce qui divise par 4 ; on compense par 2² :

```text
110,1  =  1,101 × 2²
```

**4. L'exposant rangé.** L'exposant vrai est 2. Le biais d'un `float` est 127 : on range 2 + 127 = 129 = 128 + 1, soit
`10000001`.

**5. La fraction.** Après la virgule vient `101`. On complète à droite jusqu'à 23 bits : `10100000000000000000000`. À
droite de la virgule, des zéros à la fin ne changent rien, comme dans 6,50.

**6. On assemble**, puis on regroupe par paquets de 4 bits pour l'écrire en hexadécimal :

```text
signe  exposant   fraction
0      10000001   10100000000000000000000

0100 0000 1101 0000 0000 0000 0000 0000
  4    0    D    0    0    0    0    0        0x40D00000
```

**7. On vérifie dans l'autre sens.** Signe positif ; exposant 129 − 127 = 2 ; `1,101` = 1 + 1/2 + 1/8 = 1,625. Et 1,625 ×
4 = 6,5.

Ici, rien n'a été arrondi : la fraction tient en 3 bits, et il y en a 23.
