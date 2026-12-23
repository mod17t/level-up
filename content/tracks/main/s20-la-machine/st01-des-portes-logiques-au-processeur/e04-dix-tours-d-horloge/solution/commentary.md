**Partie 1.** Seuls les instants 2, 4 et 5 ont un top. À l'instant 2, on écrit 1. À l'instant 3, `d` tombe à 0 mais il n'y a pas de
top : `q` reste à 1. À l'instant 4, il y a un top, mais la commande d'écriture vaut 0 : la bascule recopie son 1. À l'instant 5, on
écrit 0. À l'instant 6, `d` remonte sans top : `q` reste à 0.

**Partie 2.** SOUSTRAIRE a le code 6, donc `0110` ; a = 2 donne `10`, b = 1 donne `01`. L'octet est `0110 1001` : 6 puis 9. Dans
l'autre sens, A7 est `1010 0111` : le code est A, puis `01` et `11`, donc `LIRE_PAR r1, [r3]`.

**Partie 3.**

- Tour 3 : 200 + 56 = 256, qui reboucle à 0. Le résultat rangé est nul, donc `z` = 1.
- Tour 4 : `CHARGER` met 9 dans `r0`, mais ne touche pas à `z`. L'indicateur parle du dernier **calcul**, pas du dernier registre
  modifié.
- Tour 5 : `z` vaut 1, le saut vers 12 est pris, et l'instruction à l'adresse 10 n'est jamais exécutée.
- Tour 6 : `pc` a déjà avancé jusqu'à 14 quand `APPELER` agit. C'est donc 14 qui est rangé dans `r3`, l'adresse où il faudra revenir,
  et non 12.
- Tour 7 : 9 − 56 = −47, qui reboucle à 256 − 47 = 209. Le résultat n'est pas nul, donc `z` = 0.
- Tour 8 : `REVENIR` remet 14 dans `pc`. Au tour 9, `ECRIRE` range 209 à l'adresse 40.
- Tour 10 : même pour `ARRET`, `pc` avance pendant la lecture. Il finit à 18, alors que l'instruction en 18 n'est pas exécutée.
