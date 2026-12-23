## Ticket SIL-1833 · Assez proches ?

Le contrôle du banc a deux défauts : il refuse des mesures justes à un arrondi près, et il accepte des mesures absentes,
codées par NaN. Corrige et complète `comparer.c`. Son en-tête `comparer.h` contient :

```c
bool est_nan(double x);
bool dans_la_plage(double mesure, double mini, double maxi);
bool proches(double a, double b, double absolue, double relative);
size_t compter_proches(const double mesures[], size_t n, double cible, double absolue, double relative);
```

- `est_nan(x)` est vraie si `x` est NaN, et seulement dans ce cas.
- `dans_la_plage` est vraie si la mesure est entre `mini` et `maxi`, bornes **comprises**. Une mesure NaN n'est dans
  aucune plage.
- `proches(a, b, absolue, relative)` est vraie si **au moins une** des deux conditions est remplie :
  - l'écart entre `a` et `b` est au plus `absolue` ;
  - l'écart est au plus `relative` fois le plus grand des deux nombres **en valeur absolue**.

  Un infini n'est proche que du même infini. NaN n'est proche de rien, pas même de NaN. L'ordre de `a` et `b` ne change
  pas la réponse.
- `compter_proches` rend le nombre de mesures, parmi les `n` cases du tableau, qui sont proches de `cible` au sens
  précédent. `n` peut valoir 0.

Exemple : avec `absolue` = 0,001 et `relative` = 0,01, les nombres 200 et 201 sont proches. Leur écart, 1, dépasse 0,001,
mais il est plus petit que 0,01 × 201 = 2,01. Avec les mêmes tolérances, 0,0001 et 0,0005 sont proches grâce à l'écart
absolu, et 200 et 210 ne le sont pas.

Les deux tolérances sont des nombres finis, positifs ou nuls. `mini` et `maxi` ne sont jamais NaN.
