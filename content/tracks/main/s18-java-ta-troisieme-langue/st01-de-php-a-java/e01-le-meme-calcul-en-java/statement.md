## Exemple commenté : le même calcul en Java

L'ancien script PHP qui calcule la consommation moyenne d'une puce, en milliwatts :

```php
function averagePower(array $readings): ?float {
    if (count($readings) === 0) {
        return null;
    }
    $total = 0;
    foreach ($readings as $mw) {
        $total += $mw;
    }
    return round($total / count($readings), 1);
}
```

Sa traduction en Java :

```java
package silice;

public final class Consommation {
    public static Double consommationMoyenne(int[] releves) {
        if (releves.length == 0) {
            return null;
        }
        long total = 0;
        for (int mw : releves) {
            total += mw;
        }
        return Math.round(10.0 * total / releves.length) / 10.0;
    }
}
```

Ce qui a changé, ligne à ligne :

1. La fonction devient une méthode `static` d'une classe : on l'appelle `Consommation.consommationMoyenne(…)`.
2. `?float` devient `Double` : le type objet, qui peut valoir `null`. Le primitif `double` ne le peut pas.
3. `array $readings` devient `int[] releves` : un tableau d'entiers, dont la taille est `releves.length`.
4. `$total = 0` devient `long total = 0` : 64 bits, pour qu'une longue série ne déborde pas.
5. `round(x, 1)` n'existe pas : on multiplie par 10, on arrondit à l'entier avec `Math.round`, puis on divise
   par `10.0`. Le `10.0` (un `double`) force tout le calcul en virgule.

Appel : `Consommation.consommationMoyenne(new int[] {412, 398, 405})` renvoie `405.0`.
