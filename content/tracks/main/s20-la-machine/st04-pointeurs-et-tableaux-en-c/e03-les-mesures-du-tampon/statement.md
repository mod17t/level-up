## Ticket SIL-1842 · Les mesures du tampon

Le tampon du banc contient des mesures (`int32_t`, en millivolts). Trois opérations servent partout. Complète `mesures.c` ;
l'en-tête `mesures.h` est fourni :

```c
bool extremes(const int32_t *t, size_t n, int32_t *mini, int32_t *maxi);
void inverser(int32_t *t, size_t n);
void deplacer(int32_t *t, size_t source, size_t destination, size_t n);
```

**`extremes`** cherche la plus petite et la plus grande des `n` mesures de `t`.

- S'il y a au moins une mesure, elle les range dans `*mini` et `*maxi`, et rend `true`.
- Si `n` vaut 0, elle rend `false` et ne touche ni à `*mini` ni à `*maxi`.

**`inverser`** remet les `n` mesures dans l'ordre inverse, dans le même tableau : {1, 2, 3, 4} devient {4, 3, 2, 1}. Avec 0 ou 1
mesure, rien ne change.

**`deplacer`** copie `n` cases, à partir de l'indice `source`, vers l'indice `destination` du même tableau.

- Les deux morceaux peuvent **se chevaucher**. Les cases d'arrivée reçoivent toujours les valeurs que les cases de départ
  avaient **avant l'appel** : `deplacer(t, 1, 0, 4)` change {1, 2, 3, 4, 5} en {2, 3, 4, 5, 5}.
- Les autres cases ne changent pas. Si `n` vaut 0, rien ne change.
- L'appelant garantit que les deux morceaux tiennent dans le tableau.

Quand `n` vaut 0, `t` peut être `NULL`. Aucune fonction ne lit ni n'écrit hors des `n` cases annoncées : ASan le vérifie.
