- Le signe a son propre bit : ce n'est pas du complément à deux. −6,5 et 6,5 ne diffèrent que par lui, et `0100` devient
  `1100`, soit `C`.
- Multiplier par 2, c'est glisser la virgule : `1,101` × 2² devient `1,101` × 2³. L'exposant rangé passe de 129 à 130, et
  la fraction ne bouge pas. Doubler un flottant est donc toujours exact, tant qu'il ne dépasse pas le plus grand.
- Pour un nombre normal, le chiffre d'avant la virgule ne peut être que 1. Ne pas le ranger donne 24 bits de précision
  avec 23 bits. Les sous-normaux font exception : leur exposant tout à 0 annonce un 0 devant la virgule.
- `01111111` vaut 127, donc l'exposant vrai est 0. La fraction `1000…` donne `1,1`, soit 1 + 1/2 = 1,5.
- 0,1 s'écrit `0,000110011…` sans fin. Le `float` le plus proche a un écart d'environ 1,5 milliardième. Aucun chiffre
  n'est tiré au hasard : ce nombre a une valeur exacte, qui n'est simplement pas 0,1.
- Entre 4 et 8, l'écart vaut 4 / 2²³ ; entre 8 et 16, 8 / 2²³, soit le double. L'erreur relative, elle, ne change pas.
