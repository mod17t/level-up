## Le pont avec PHP et Python

Tu connais déjà deux langages. Java a les mêmes idées (fonctions, classes, boucles, exceptions, tests), avec une
différence de fond : un **compilateur** lit tout le programme avant de l'exécuter et refuse ce qui est mal typé.
PHP et Python découvrent une erreur de type au moment où la ligne s'exécute ; Java la signale avant.

## La forme d'un programme

```java
package silice;

public final class Consommation {
    public static double moyenne(int[] releves) {
        long total = 0;
        for (int mw : releves) {
            total += mw;
        }
        return (double) total / releves.length;
    }
}
```

- tout vit dans une **classe**, et le fichier porte le nom de sa classe publique : `Consommation.java` ;
- `package silice;` range la classe dans un espace de noms, comme `namespace` en PHP ;
- chaque variable a un **type** (`long total`, `int mw`) ; `var` le laisse déduire au compilateur ;
- `for (int mw : releves)` est le `foreach` de Java ; un tableau a une taille fixe, `releves.length` ;
- les blocs sont entre accolades et les instructions finissent par `;`, comme en PHP, mais sans `$`.

## Les types et leurs pièges

| Écrit en PHP | Traduit trop vite en Java | Ce qui se passe |
|---|---|---|
| `$bonnes / $total * 100` | `bonnes / total * 100` | `3 / 4` vaut `0` entre deux `int` |
| `intdiv(-7, 2)` = -3 | `-7 / 2` | `-3` aussi : Java tronque vers zéro (Python donnerait `-4`) |
| `$a * $b` (grands entiers) | `a * b` avec deux `int` | dépasse 2 147 483 647 et devient négatif, sans erreur |
| `if ($n)` | `if (n)` | ne compile pas : seul un `boolean` est vrai ou faux |
| `$code === 'OK'` | `code == "OK"` | compare les **objets** ; on écrit `"OK".equals(code)` |
| `(int) '12a'` = 12 | `Integer.parseInt("12a")` | lève `NumberFormatException` |

Pour un dépassement, on calcule en `long` **avant** l'opération : `(long) a * b`. Écrire `(long) (a * b)`
convertit un résultat déjà faux.

## Les chaînes

`String` est immuable. `+` concatène de gauche à droite, donc `"x" + 1 + 2` donne `"x12"`. Pour assembler un
texte dans une boucle, on utilise `StringBuilder` ; pour formater un nombre, `String.format(Locale.ROOT,
"%.1f", x)`, où `Locale.ROOT` impose le point décimal quelle que soit la langue de la machine. `split(";")`
découpe une chaîne et `trim()` retire les espaces autour.

## Les exceptions

Java signale une donnée invalide par une exception, comme PHP et Python :

```java
if (total <= 0) {
    throw new IllegalArgumentException("total invalide : " + total);
}
try {
    frequence = Integer.parseInt(champ);
} catch (NumberFormatException e) {
    invalides++;
}
```

`IllegalArgumentException` dit « tu m'as donné un argument impossible ». On attrape le type précis, jamais
toutes les exceptions d'un coup. Les tests JUnit vérifient tes méthodes ; tu écriras les tiens à la dernière
étape.
