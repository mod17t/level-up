## Ticket SIL-1813 · L'additionneur de huit bits

Les portes sont prêtes : à partir d'ici, tu peux te servir de `!`, `&&`, `||` et `^` (le OU exclusif de Java), puisque tu sais que
chacun se construit avec des NON-ET. Il reste à les assembler en additionneur. Complète la classe `Additionneur`.

**Comment un nombre est rangé.** Un nombre est un `boolean[]` où la case **0** contient le bit de **poids faible**, celui qui compte
pour 1. La case 1 compte pour 2, la case 2 pour 4, et ainsi de suite. Attention : lu de gauche à droite, le tableau est donc à
l'envers de l'écriture habituelle. Le nombre 6, qui s'écrit `00000110`, est rangé ainsi :

```text
case      0      1     2     3      4      5      6      7
valeur  false  true  true  false  false  false  false  false
compte    1      2     4     8      16     32     64    128        2 + 4 = 6
```

Deux records sont fournis :

```java
public record Colonne(boolean somme, boolean retenue) {}      // ce qui sort d'une colonne
public record Resultat(boolean[] bits, boolean retenue) {}    // ce qui sort de toute la chaîne
```

Les quatre méthodes, toutes statiques :

- `additionneurComplet(a, b, retenue)` additionne trois bits et rend une `Colonne` : le bit posé et la retenue suivante.
- `additionner(a, b, retenueEntrante)` additionne deux nombres, plus 1 si `retenueEntrante` vaut `true`. Elle rend un `Resultat` :
  autant de bits que `a`, et la retenue qui sort de la dernière colonne.
- `soustraire(a, b)` calcule a − b **avec l'additionneur**. Si a < b, le résultat reboucle : sur 8 bits, 5 − 9 donne 252. La retenue
  du `Resultat` est celle qui sort de l'additionneur ; elle vaut `true` quand a ≥ b.
- `estNul(bits)` dit si tous les bits valent `false`. Le P8 s'en servira pour son indicateur `z`.

Deux précisions :

- les tableaux ont 8 cases dans le P8, mais ton circuit marche pour **n'importe quelle** longueur, même 100 bits : c'est la même
  chaîne, plus longue. Si `a` et `b` n'ont pas la même longueur, `additionner` et `soustraire` lèvent `IllegalArgumentException` ;
- aucune méthode ne modifie les tableaux reçus.
