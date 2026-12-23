## Ticket SIL-1811 · Exemple commenté : un OU avec des NON-ET

La fonderie de Silice sait graver une seule porte de façon fiable : le NON-ET, dont la sortie vaut 0 seulement quand ses deux
entrées valent 1. L'équipe a besoin d'un OU : 1 dès qu'une entrée au moins vaut 1.

**L'idée.** Un OU vaut 0 dans un seul cas : `a` et `b` valent 0. Autrement dit, « a ou b » est le contraire de « (non a) et
(non b) ». Or « le contraire de … et … », c'est exactement un NON-ET. Il suffit de lui donner `non a` et `non b`.

```text
a ──┬──┐
    │  NON-ET ── p ──┐
    └──┘             │
                     NON-ET ── s
b ──┬──┐             │
    │  NON-ET ── q ──┘
    └──┘
```

1. En haut, le fil `a` arrive aux deux entrées de la même porte. Elle calcule « non (a et a) », c'est-à-dire « non a ».
2. En bas, la même chose avec `b`.
3. La dernière porte calcule « non (p et q) ».

**La vérification.** On remplit la table de gauche à droite, un fil après l'autre :

| a | b | p = non a | q = non b | p et q | s = non (p et q) |
|---|---|---|---|---|---|
| 0 | 0 | 1 | 1 | 1 | 0 |
| 0 | 1 | 1 | 0 | 0 | 1 |
| 1 | 0 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 0 | 1 |

La colonne `s` est celle d'un OU, ligne par ligne. En Java, le même circuit s'écrit avec un appel par porte :

```java
boolean p = NonEt.de(a, a);
boolean q = NonEt.de(b, b);
return NonEt.de(p, q);
```
