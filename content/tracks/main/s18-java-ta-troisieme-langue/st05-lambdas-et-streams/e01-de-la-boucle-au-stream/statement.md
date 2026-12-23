## Exemple commenté : de la boucle au stream

La fréquence moyenne par catégorie des puces sobres (3000 mW au plus), écrite avec une boucle :

```java
Map<Categorie, Long> sommes = new EnumMap<>(Categorie.class);
Map<Categorie, Integer> nombres = new EnumMap<>(Categorie.class);
for (Puce p : puces) {
    if (p.consommation() <= 3000) {
        sommes.merge(p.categorie(), (long) p.frequence(), Long::sum);
        nombres.merge(p.categorie(), 1, Integer::sum);
    }
}
Map<Categorie, Double> moyennes = new EnumMap<>(Categorie.class);
for (Categorie c : sommes.keySet()) {
    moyennes.put(c, (double) sommes.get(c) / nombres.get(c));
}
```

La même chose avec un stream :

```java
Map<Categorie, Double> moyennes = puces.stream()
    .filter(p -> p.consommation() <= 3000)
    .collect(Collectors.groupingBy(
        Puce::categorie,
        () -> new EnumMap<>(Categorie.class),
        Collectors.averagingInt(Puce::frequence)));
```

Ce qui a changé :

1. Le `if` devient `filter`, avec une lambda qui dit **quelles** puces garder.
2. Les deux maps de cumul disparaissent : `groupingBy` regroupe par catégorie, et `averagingInt` calcule la
   moyenne de chaque groupe.
3. Le deuxième argument de `groupingBy` choisit la map produite : ici une `EnumMap`.
4. Le stream est créé, parcouru une fois par `collect`, puis abandonné.
