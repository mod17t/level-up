## Le pont avec PHP et Python

En PHP, un seul type fait tout : le tableau. En Python, `list`, `dict` et `set`. Java sépare l'**interface**
(ce qu'on peut faire) de l'**implémentation** (comment c'est rangé), et le type des éléments est vérifié à la
compilation.

## Choisir sa collection

| Besoin | Déclaration | Implémentation |
|---|---|---|
| une suite ordonnée, accès par indice | `List<Puce>` | `ArrayList` |
| l'appartenance, sans doublon | `Set<String>` | `HashSet` (sans ordre), `TreeSet` (trié) |
| une association | `Map<String, Integer>` | `HashMap` (sans ordre), `TreeMap` (clés triées), `EnumMap` (ordre de l'enum) |
| une file ou une pile | `Deque<Mesure>` | `ArrayDeque` |

```java
Map<Categorie, Integer> nombre = new EnumMap<>(Categorie.class);
for (Puce p : puces) {
    nombre.merge(p.categorie(), 1, Integer::sum);       // 1 si la clé est absente, sinon ancienne valeur + 1
}
Map<String, List<Puce>> parLot = new TreeMap<>();
parLot.computeIfAbsent(lot, cle -> new ArrayList<>()).add(puce);
```

`List.of(…)`, `Map.of(…)` et `List.copyOf(…)` sont **non modifiables**. Une méthode qui reçoit une liste ne
sait pas si elle l'est : pour la trier sans la modifier, on trie une copie (`new ArrayList<>(liste)`).

## Trier

```java
List<Puce> triees = new ArrayList<>(puces);
triees.sort(Comparator.comparingInt(Puce::frequence).reversed().thenComparing(Puce::id));
```

Le comparateur se construit par clés successives. `reversed()` inverse tout ce qui le précède : placé après
`thenComparing`, il inverserait aussi l'ordre des identifiants. `List.subList(0, n)` donne les `n` premiers
éléments (une vue, que l'on copie si on la renvoie).

## Les génériques

```java
public final class Boite<T> {
    private final List<T> contenu = new ArrayList<>();
    public void ranger(T element) { contenu.add(element); }
    public T premier() { return contenu.get(0); }
}

public static <T extends Comparable<T>> T plusPetit(List<T> valeurs) { … }
```

`Boite<Puce>` ne contient que des `Puce`, vérifié par le compilateur. `<T extends Comparable<T>>` exige que
les `T` aient une méthode `compareTo`, ce qui permet d'écrire `a.compareTo(b) < 0`. Les génériques
n'acceptent pas de primitifs : `List<Integer>`, pas `List<int>`.

## equals et hashCode

Une `HashMap` range chaque clé dans une case choisie d'après `hashCode()`, puis compare avec `equals()` les
clés de cette case. D'où le contrat : **deux objets égaux ont le même hashCode**. Redéfinir `equals` sans
`hashCode` laisse le `hashCode` d'`Object`, différent pour chaque objet, et la clé devient introuvable.

```java
@Override
public boolean equals(Object autre) {
    return autre instanceof Coordonnee c && x == c.x && y == c.y;
}

@Override
public int hashCode() {
    return Objects.hash(x, y);
}
```

`@Override` demande au compilateur de vérifier qu'on redéfinit bien une méthode existante : une faute de
signature (`equals(Coordonnee autre)`) serait sinon une **surcharge** silencieuse, jamais appelée par les
collections. Un record écrit les deux méthodes pour toi.
