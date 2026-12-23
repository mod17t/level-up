## Ticket SIL-1834 · Le total qui s'arrête

Le banc ajoute chaque mesure à un total, en `float`. Au milieu de la journée, le total ne monte plus. L'équipe veut
reproduire le défaut, le mesurer, puis écrire des calculs dont l'erreur reste petite. Écris les quatre fonctions de
`sommes.c`, annoncées par `sommes.h` (qui inclut `<stddef.h>`) :

```c
float somme_float(const float t[], size_t n);
double erreur_du_total(const float t[], size_t n);
double somme_compensee(const double t[], size_t n);
double variance(const double t[], size_t n);
```

1. `somme_float` refait le calcul actuel : un total en `float`, qui part de 0 et reçoit les mesures une à une, de la
   première à la dernière. Elle rend donc le même résultat **faux** que le banc.
2. `erreur_du_total` rend l'écart, **positif ou nul**, entre `somme_float(t, n)` et la vraie somme. L'écart rendu doit
   être juste à un millième près, pour des totaux jusqu'à vingt millions.
3. `somme_compensee` additionne des mesures en `double`, **toutes positives ou nulles**. L'erreur doit être au plus 10⁻¹⁵
   fois la vraie somme, soit quelques arrondis en tout, même avec un million de mesures. Une boucle ordinaire n'y arrive
   pas.
4. `variance` mesure la dispersion des mesures : la moyenne des **carrés des écarts à la moyenne**. Pour 4, 7, 13 et 16,
   la moyenne est 10, les écarts sont −6, −3, 3 et 6, leurs carrés 36, 9, 9 et 36, et la variance vaut 90 / 4 = 22,5. Elle
   doit être juste à un millionième près, y compris quand les mesures sont grandes et presque égales, comme 1 000 000 004,
   1 000 000 007, 1 000 000 013 et 1 000 000 016 : la réponse est encore 22,5.

`n` peut valoir 0 dans les trois premières, qui rendent alors 0. Pour `variance`, `n` vaut au moins 1, et une seule mesure
donne 0. Ne modifie pas les tableaux, et ne lis aucune case au-delà des `n` premières.
