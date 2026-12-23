## Les grappes de serveurs

Le banc de test de Silice compte `n` serveurs, numérotés de `0` à `n - 1`. Les techniciens les relient au fil de
la journée ; deux serveurs reliés, directement ou par d'autres, forment une **grappe**.

- `new Grappes(n)` : `n` serveurs, chacun seul dans sa grappe.
- `void relier(int a, int b)` : relie `a` et `b` (relier deux serveurs déjà dans la même grappe ne change rien).
- `boolean ensemble(int a, int b)` : `a` et `b` sont-ils dans la même grappe ?
- `int nombre()` : le nombre de grappes.
- `int taille(int a)` : le nombre de serveurs de la grappe de `a`.
- Jusqu'à un million de serveurs et un million d'opérations.

```java
Grappes g = new Grappes(5);
g.relier(0, 1);
g.relier(3, 4);
g.ensemble(0, 4);   // false
g.relier(1, 4);
g.ensemble(0, 3);   // true
g.nombre();         // 2 : {0, 1, 3, 4} et {2}
g.taille(3);        // 4
```
