Un registre est une suite de champs : son bit 31 n'est pas un signe, c'est un bit comme les autres. En non signé, chaque
décalage est défini tant que le rang est inférieur à 32 : `>>` fait entrer des 0 à gauche, et `<<` laisse sortir les bits
du haut sans erreur. Avec un `int32_t`, `>>` sur un registre dont le bit 31 est à 1 ferait entrer des 1 avec gcc, et
`1 << 31` serait un comportement indéfini, car 2³¹ n'est pas un `int`. On garde donc les bits en non signé, et l'on ne
passe en signé qu'au moment de lire un nombre qui l'est.
