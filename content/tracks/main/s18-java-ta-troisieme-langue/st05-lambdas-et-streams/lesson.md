## Le pont avec PHP et Python

`array_filter`, `array_map` et `usort` avec une fonction anonyme en PHP ; compréhensions, `sorted(key=…)` et
fonctions de première classe en Python. Java a les **lambdas** depuis Java 8, et les **streams** pour enchaîner
les transformations.

## Lambdas et interfaces fonctionnelles

```java
Predicate<Puce> rapide = p -> p.frequence() >= 3000;
Function<Puce, String> plaquette = p -> p.id().substring(0, p.id().indexOf('-'));
Comparator<Puce> parId = Comparator.comparing(Puce::id);          // référence de méthode
Supplier<List<Puce>> nouvelleListe = ArrayList::new;               // référence de constructeur
```

Une lambda n'a pas de type à elle : elle prend celui de l'interface **fonctionnelle** attendue (une seule
méthode abstraite). `Puce::id` est une référence de méthode, équivalente à `p -> p.id()`. Une lambda ne peut
lire que des variables locales qui ne changent plus (« effectivement finales ») : pour compter dans une
lambda, on utilise plutôt un collecteur.

Les comparateurs se composent :

```java
Comparator<Puce> ordre = Comparator.comparingInt(Puce::frequence).reversed()
    .thenComparing(Puce::id);
```

`reversed()` inverse tout ce qui le précède ; `thenComparing` départage les égalités.

## Les streams

```java
Map<Categorie, Long> nombre = puces.stream()
    .filter(p -> p.consommation() <= 3000)
    .collect(Collectors.groupingBy(Puce::categorie, () -> new EnumMap<>(Categorie.class), Collectors.counting()));

String premium = puces.stream()
    .filter(p -> p.categorie() == Categorie.PREMIUM)
    .map(Puce::id)
    .sorted()
    .collect(Collectors.joining(", "));

Optional<Puce> sobre = puces.stream().min(Comparator.comparingInt(Puce::consommation));
```

- les opérations **intermédiaires** (`filter`, `map`, `sorted`, `distinct`, `limit`) décrivent le traitement
  sans l'exécuter ; l'opération **terminale** (`collect`, `toList`, `count`, `min`, `anyMatch`) le déclenche ;
- les éléments traversent la chaîne **un par un** : `limit(2)` arrête tout dès le deuxième résultat ;
- un stream ne se réutilise pas : on en crée un nouveau à chaque calcul ;
- `mapToInt(Puce::frequence)` donne un `IntStream` avec `sum()`, `average()` (un `OptionalDouble`), `max()`.

## Les collecteurs

| Collecteur | Produit |
|---|---|
| `toList()` (sur le stream) | une liste non modifiable |
| `Collectors.joining(", ")` | une chaîne |
| `Collectors.groupingBy(f)` | `Map<clé, List<T>>` |
| `groupingBy(f, Collectors.counting())` | `Map<clé, Long>` |
| `groupingBy(f, TreeMap::new, Collectors.averagingInt(g))` | moyenne de `g` par clé, clés triées |
| `Collectors.toMap(k, v)` | une map ; une clé en double lève `IllegalStateException` |

Un stream remplace une boucle quand il se lit comme une phrase. Quand il faut sortir tôt sur plusieurs
conditions, modifier un état ou lever une exception vérifiée, la boucle reste plus claire.
