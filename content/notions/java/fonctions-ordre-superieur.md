---
title: Les fonctions d'ordre supérieur
level: 4
kind: conceptual
minutes: 10
summary: "Écrire des méthodes qui reçoivent ou renvoient des fonctions, composer, réduire une liste à partir d'un élément neutre, et savoir quelles lois permettent de réécrire un calcul sans changer son résultat."
seeAlso: [java.streams, python.decorateurs, maths.recurrence, java.valeurs-immuables]
---
## Recevoir et renvoyer une fonction

```java
static <T> Optional<T> premier(List<T> elements, Predicate<? super T> garde) {   // reçoit une fonction
    for (T e : elements) {
        if (garde.test(e)) return Optional.of(e);
    }
    return Optional.empty();
}

static Predicate<Integer> entre(int min, int max) {                              // renvoie une fonction
    return x -> min <= x && x <= max;
}

premier(List.of(12, 47, 30), entre(20, 40));                                     // Optional[30]
```

`entre(20, 40)` **fixe** deux paramètres d'avance. La lambda s'en souvient. On vérifie les paramètres à la
fabrication, une seule fois, et non à chaque appel.

| Interface | Appel |
|---|---|
| `Function<T, R>` | `f.apply(x)` |
| `BiFunction<A, B, R>` | `f.apply(a, b)` |
| `Predicate<T>` | `p.test(x)` |

`? super T` : ce que la fonction **reçoit** peut être plus général que `T`. `? extends R` : ce qu'elle **renvoie** peut
être plus précis que `R`.

## Composer

`f.andThen(g)` applique f puis g ; `f.compose(g)` applique g puis f. En maths, « f puis g » s'écrit `g∘f`, et
`(g∘f)(x) = g(f(x))`. `Function.identity()` ne change rien : c'est l'élément neutre de la composition.

## Réduire

Une réduction part d'un **élément de départ** et absorbe les éléments un à un :

```text
réduire([a, b, c], départ, étape) = étape(étape(étape(départ, a), b), c)
```

Le bon départ est l'**élément neutre** de l'opération : 0 pour `+`, 1 pour `×`, `""` pour coller des textes, `true` pour
« et ». C'est aussi le résultat pour une liste vide. `map` et `filter` sont des réductions qui partent d'une liste
vide.

## Les lois utiles

| Loi | Condition |
|---|---|
| `map(f)` puis `map(g)` = `map(g∘f)` | f et g **pures** (même entrée, même résultat, aucun autre effet) |
| réduire par morceaux = réduire d'un coup | opération **associative**, et départ neutre |

La première se démontre par récurrence sur la liste : vraie pour `[]`, puis pour `x suivi de reste` si elle l'est pour
`reste`.

## Quand elles ne s'appliquent pas

- `-` et `/` ne sont pas associatives ; la moyenne non plus. On réduit la somme et le nombre, puis on divise à la fin.
- L'addition des `double` ne l'est qu'à peu près : le dernier chiffre peut changer avec l'ordre.
- Une fonction qui affiche, compte ou modifie une variable voit l'ordre de ses appels changer.
- `filter` et `map` ne s'échangent pas librement : filtrer avant ou après une correction ne garde pas les mêmes éléments.
