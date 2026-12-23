---
title: De PHP à Java
level: 4
kind: conceptual
minutes: 8
summary: "Ce qui change quand on passe de PHP à Java : un compilateur qui vérifie les types, des types primitifs de taille fixe, la division entière, les chaînes immuables et l'égalité avec equals."
seeAlso: [python.bases, php.syntaxe-moderne]
---
## Un compilateur avant l'exécution

```java
package silice;

public final class Rendement {
    public static double pourcentage(int bonnes, int total) {
        return 100.0 * bonnes / total;
    }
}
```

- Tout code vit dans une **classe** ; le fichier porte le nom de la classe publique (`Rendement.java`) ;
- chaque variable, paramètre et retour a un **type déclaré** ; `javac` refuse de compiler un appel mal typé,
  avant toute exécution ;
- `static` : la méthode appartient à la classe, on l'appelle `Rendement.pourcentage(…)`, comme `Rendement::`
  en PHP ;
- `var total = 0;` laisse le compilateur déduire le type (`int`), qui reste fixe ensuite.

## Les types primitifs

| Type | Contenu | Piège |
|---|---|---|
| `int` | entier sur 32 bits | `Integer.MAX_VALUE + 1` donne `-2147483648`, sans erreur |
| `long` | entier sur 64 bits | il faut un `L` aux grandes constantes : `3_000_000_000L` |
| `double` | nombre à virgule | `0.1 + 0.2` ne vaut pas `0.3` exactement |
| `boolean` | `true` ou `false` | aucun autre type n'est vrai ou faux : `if (n)` ne compile pas |
| `char` | un caractère, entre apostrophes | `'a' + 1` vaut `98` (un `int`) |

## La division et les conversions

- entre deux `int`, `/` est une **division entière** tronquée vers zéro : `7 / 2` vaut `3`, `-7 / 2` vaut `-3` ;
- dès qu'un des deux est `double`, le calcul se fait en `double` : `7 / 2.0` vaut `3.5` ;
- l'ordre compte : `bonnes / total * 100` divise d'abord deux entiers (souvent `0`) ;
- `(int) 3.99` tronque à `3` ; `Math.round(2.5)` vaut `3`, `Math.round(-2.5)` vaut `-2`.

## Les chaînes

- `String` est **immuable** ; `+` concatène, de gauche à droite : `"x" + 1 + 2` vaut `"x12"`, `1 + 2 + "x"`
  vaut `"3x"` ;
- `String.format("%.1f %%", 12.34)` formate (attention : la virgule ou le point dépend de la langue du système,
  `String.format(Locale.ROOT, …)` impose le point) ;
- `Integer.parseInt("12a")` lève `NumberFormatException` : pas de conversion silencieuse ;
- pour construire une chaîne dans une boucle, `StringBuilder` évite de recopier la chaîne à chaque tour.

## L'égalité

`==` compare les **valeurs** des primitifs, mais l'**identité** des objets : deux `String` égales peuvent être
deux objets différents. On compare le contenu avec `a.equals(b)`, et `Objects.equals(a, b)` si l'un peut être
`null`.
