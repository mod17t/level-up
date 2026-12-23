---
title: Collections et génériques
level: 4
kind: procedural
minutes: 9
summary: "List, Set et Map et leurs implémentations, les génériques qui typent leur contenu, le tri avec Comparator, et le contrat d'equals et de hashCode sans lequel une clé de HashMap se perd."
seeAlso: [algo.table-de-hachage, python.collections, java.classes]
---
## Les trois interfaces

| Interface | Implémentation courante | Ordre | Usage |
|---|---|---|---|
| `List<E>` | `ArrayList` | ordre d'insertion | accès par indice |
| `Set<E>` | `HashSet`, `TreeSet` | aucun, ou trié | appartenance, sans doublon |
| `Map<K, V>` | `HashMap`, `TreeMap`, `EnumMap` | aucun, trié par clé, ordre de l'enum | association clé → valeur |

On déclare l'**interface** et on choisit l'implémentation à droite :
`Map<String, Integer> parPlaquette = new HashMap<>();`. `List.of(…)` et `Map.of(…)` créent des collections
**non modifiables** : `add` y lève `UnsupportedOperationException`.

## Les génériques

`List<Puce>` ne contient que des `Puce` : le compilateur refuse un `add("texte")`. Les génériques ne prennent
pas de primitifs : `List<Integer>`, avec conversion automatique (`int` ↔ `Integer`). Piège : sur une
`List<Integer>`, `remove(1)` retire l'élément d'**indice** 1, `remove(Integer.valueOf(1))` la **valeur** 1.

```java
public static <T extends Comparable<T>> T plusGrand(List<T> valeurs) { … }
```

Une méthode générique déclare son type `<T>` avant le retour ; `extends Comparable<T>` exige que les `T`
sachent se comparer.

## Compter, regrouper, trier

Les exemples supposent que le record `Puce` de la fiche sur les classes offre aussi une méthode
`Categorie categorie()`, qui renvoie la catégorie de la puce (l'enum `Categorie` de la même fiche).

```java
Map<Categorie, Integer> nombre = new EnumMap<>(Categorie.class);
for (Puce p : puces) nombre.merge(p.categorie(), 1, Integer::sum);

puces.sort(Comparator.comparingInt(Puce::frequence).reversed().thenComparing(Puce::id));
```

`getOrDefault`, `merge` et `computeIfAbsent` évitent les `if (map.containsKey(…))`. Un `Comparator` se
construit par clés successives ; `reversed()` inverse **tout** ce qui précède.

## equals et hashCode

`HashMap` et `HashSet` rangent un objet d'après `hashCode()`, puis comparent avec `equals()`. Le contrat :
deux objets égaux ont **le même** `hashCode`. Redéfinir `equals` sans `hashCode` rend la clé introuvable :
`set.contains(new Coordonnee(1, 2))` répond `false` alors qu'un objet égal y est. Un record respecte le contrat
sans effort ; une classe utilise `Objects.hash(x, y)`. Une clé ne doit pas changer pendant qu'elle est dans la
map.
