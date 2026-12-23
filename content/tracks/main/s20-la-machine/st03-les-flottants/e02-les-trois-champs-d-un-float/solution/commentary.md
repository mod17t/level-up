- Les champs se lisent comme ceux du registre de l'étape 2 : décaler, puis masquer. Le signe est tout en haut, le masque
  est inutile.
- `classer` : l'exposant tranche d'abord entre trois situations (tout à 0, tout à 1, autre), et la fraction finit le
  travail. `a ? b : c` s'écrit comme en Java.
- La fraction est un entier de 0 à 2²³ − 1. La diviser par 2²³ = 8 388 608 remet la virgule à sa place. Le `.0` compte :
  entre deux entiers, la division donnerait 0.
- La conversion en `int` compte aussi : l'exposant rangé est non signé, et `125u - 127` vaudrait 4 294 967 294.
- Pour un zéro ou un sous-normal, pas de 1 devant la virgule, et l'exposant vrai est −126, pas −127. Ainsi, le plus grand
  sous-normal est juste en dessous du plus petit normal, sans trou.
- Multiplier ou diviser un `double` par 2 est exact ici : son exposant a bien plus de place que celui d'un `float`. Aucun
  arrondi n'a donc lieu, et le test peut comparer avec `==`. `<math.h>` propose aussi `ldexp(x, e)`, qui calcule x × 2ᵉ
  d'un coup.
- `bits_de` copie les 32 bits sans les convertir. À l'inverse, `(uint32_t) 6.5f` convertit la **valeur**, et donne 6.
