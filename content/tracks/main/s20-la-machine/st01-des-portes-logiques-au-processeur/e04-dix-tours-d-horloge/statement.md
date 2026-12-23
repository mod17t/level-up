## Ticket SIL-1814 · Dix tours d'horloge

Avant d'écrire le simulateur du P8, l'équipe veut être sûre de savoir faire son travail **à la main**. Le texte ci-dessous contient
dix-sept trous, numérotés de `(1)` à `(17)`.

**Comment lire les tableaux.**

- Partie 1 : à chaque instant, `d` est la valeur présentée à la bascule et `ecrire` sa commande d'écriture. « top » dit si
  l'horloge bat à cet instant. Quand elle bat, la bascule regarde les valeurs de cette ligne-là.
- Partie 2 : le premier octet d'une instruction contient le code sur les 4 bits hauts, puis a sur 2 bits, puis b sur 2 bits.
- Partie 3 : le programme est chargé à l'adresse 0 dans un P8 dont tout vaut zéro. Chaque ligne montre l'état **à la fin** du tour. Un
  point remplace une valeur que l'on ne te demande pas. `r2` ne sert jamais.

**Ta réponse.** Écris exactement dix-sept lignes, une par trou, dans l'ordre, sans recopier les numéros. Le trou `(6)` attend deux
chiffres hexadécimaux, sans `0x`. Tous les autres attendent un nombre écrit en décimal. Le trou `(12)` apparaît deux fois : c'est la
même réponse, à n'écrire qu'une fois.
