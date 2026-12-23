## Exemple commenté : l'orientation de la plaquette

Avant une mesure, le banc fait tourner la plaquette sur son support. Tourner de 450 degrés ou de 90, c'est arriver au même
endroit : 450 = 360 + 90, un tour complet de plus. Tourner de -270 aussi.

```java
/**
 * L'orientation d'une plaquette sur son support.
 *
 * Représente : la direction obtenue en tournant de « degres » degrés depuis la butée.
 * Invariant : 0 <= degres < 360.
 */
public final class Orientation {
    private int degres;

    public Orientation(int angle) {
        degres = Math.floorMod(angle, 360);
    }

    public void demiTour() {
        if (degres < 180) {
            degres = degres + 180;
        } else {
            degres = degres - 180;
        }
    }

    @Override
    public boolean equals(Object autre) {
        return autre instanceof Orientation o && degres == o.degres;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(degres);
    }

    @Override
    public String toString() {
        return degres + "°";
    }
}
```

`Math.floorMod(a, 360)` est le reste de la saison 14, toujours entre 0 et 359 : `floorMod(-90, 360)` vaut 270. L'opérateur
`%` de Java, lui, garde le signe : `-90 % 360` vaut -90.

**La fonction d'abstraction** est la ligne « Représente » : du nombre stocké, elle donne une direction. 90 et 450 donneraient
la même. **L'invariant** ne permet qu'un nombre par direction : `equals` peut donc comparer les champs.

**La preuve de l'invariant**, par récurrence sur le nombre d'appels à une méthode :

- **Base.** Après le constructeur, `degres` est un reste dans la division par 360 : il est entre 0 et 359, quel que soit
  l'angle reçu.
- **Hérédité.** Supposons `0 <= degres < 360` avant un appel. Seul `demiTour` modifie `degres`, et il a deux cas :
  - si `degres < 180`, alors `0 <= degres < 180`. On ajoute 180 partout : `180 <= degres + 180 < 360`. Par exemple, 90
    devient 270 ;
  - sinon, `180 <= degres < 360`. On retire 180 partout : `0 <= degres - 180 < 180`. Par exemple, 270 devient 90.

  Dans les deux cas, le nouveau `degres` est entre 0 et 359. `equals`, `hashCode` et `toString` ne modifient rien.
- **Rien d'autre ne change `degres`** : le champ est privé, et c'est un `int`, que l'on ne peut que copier.

Donc, après n'importe quelle suite d'appels, `degres` est entre 0 et 359.
