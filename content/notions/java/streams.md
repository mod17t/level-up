---
title: Lambdas et streams
level: 4
kind: procedural
minutes: 9
summary: "Les lambdas et les références de méthodes, les interfaces fonctionnelles de java.util.function, et les streams qui filtrent, transforment, regroupent et agrègent une collection de façon paresseuse."
seeAlso: [python.fonctions, python.iterateurs, java.collections]
---
## Lambdas et références de méthodes

```java
Predicate<Puce> rapide = p -> p.frequence() >= 3000;
Function<Puce, String> id = Puce::id;                 // référence de méthode
Comparator<Puce> parFrequence = Comparator.comparingInt(Puce::frequence);
```

Une lambda implémente une interface **fonctionnelle** (une seule méthode abstraite). Les plus courantes :
`Predicate<T>` (test), `Function<T, R>` (transformation), `Consumer<T>` (action), `Supplier<T>` (fabrique),
`BinaryOperator<T>` (combinaison). Elles se composent : `rapide.and(froide)`, `f.andThen(g)`. Une lambda ne
peut lire que des variables locales **effectivement finales**.

## Un stream

L'exemple suppose que le record `Puce` de la fiche sur les classes offre aussi une méthode
`Categorie categorie()`, qui renvoie la catégorie de la puce (l'enum `Categorie` de la même fiche).

```java
Map<Categorie, Long> parCategorie = puces.stream()
    .filter(Puce::estRapide)                                   // opérations intermédiaires : paresseuses
    .collect(Collectors.groupingBy(Puce::categorie, () -> new EnumMap<>(Categorie.class), Collectors.counting()));
```

- un stream ne stocke rien et ne se parcourt **qu'une fois** ;
- les opérations intermédiaires (`filter`, `map`, `sorted`, `distinct`, `limit`) ne font **rien** tant
  qu'aucune opération terminale (`collect`, `count`, `forEach`, `findFirst`, `toList`) n'est appelée ;
- les éléments traversent la chaîne **un par un** : un `limit(2)` arrête le parcours dès le deuxième ;
- `mapToInt(…)` donne un `IntStream` avec `sum()`, `average()` (un `OptionalDouble`), `max()`.

## Les collecteurs

| Collecteur | Résultat |
|---|---|
| `Collectors.toList()` ou `.toList()` | une liste (non modifiable avec `.toList()`) |
| `Collectors.joining(", ")` | une chaîne |
| `Collectors.groupingBy(clé)` | `Map<clé, List<T>>` |
| `groupingBy(clé, counting())` | `Map<clé, Long>` |
| `groupingBy(clé, TreeMap::new, averagingInt(f))` | moyenne par clé, clés triées |
| `Collectors.toMap(k, v)` | une map ; lève `IllegalStateException` si une clé revient |

Un stream remplace une boucle quand il se lit comme une phrase ; une boucle reste plus claire quand il faut
sortir tôt avec plusieurs conditions ou modifier un état.
