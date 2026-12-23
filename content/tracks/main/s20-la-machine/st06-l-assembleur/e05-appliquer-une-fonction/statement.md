## Ticket SIL-1865 · Appliquer une fonction à chaque case

Le morceau d'assembleur en cause applique une correction à chaque mesure, et abîme au passage un registre de la fonction qui
l'appelle. L'équipe préfère le réécrire. Dans `appliquer.s`, écris deux fonctions qui en appellent une autre, reçue en argument :

```c
void appliquer(int32_t *t, size_t n, int32_t (*f)(int32_t));
int64_t accumuler(const int32_t *t, size_t n, int64_t depart, int64_t (*f)(int64_t, int32_t));
```

1. `appliquer` remplace chaque case `t[i]` par `f(t[i])`. Avec {1, 2, 3} et une fonction qui double, le tableau devient
   {2, 4, 6}.
2. `accumuler` part de la valeur `depart` et la fait passer par toutes les cases : acc ← f(acc, t[i]), puis elle rend acc.
   Avec {1, 2, 3}, `depart` = 10 et une fonction qui additionne, elle rend ((10 + 1) + 2) + 3 = 16. C'est le `reduce` que
   tu connais.

Ce qui est vérifié :

- `f` est appelée exactement une fois par case, de la première à la dernière ;
- avec `n` = 0, `f` n'est jamais appelée, aucune case n'est lue, et `accumuler` rend `depart` ;
- `f` est une fonction quelconque qui respecte la convention d'appel, **et rien de plus** : l'une de celles des tests change
  exprès tous les registres qu'elle a le droit de changer ;
- juste avant chaque appel de `f`, `rsp` est un multiple de 16 ;
- tes fonctions rendent les registres préservés intacts ;
- la case passée à `f` et le résultat de `f` dans `appliquer` sont des `int32_t` : seuls leurs 32 bits bas comptent.
  L'accumulateur, lui, occupe 64 bits.
