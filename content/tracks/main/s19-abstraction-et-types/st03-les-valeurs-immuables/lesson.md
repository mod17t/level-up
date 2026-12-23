## Le pont avec ce que tu connais

En PHP (saison 7), une classe `readonly` et des méthodes `with…` donnaient des objets qui ne changent jamais.
En Java (saison 18), `List.copyOf` empêchait une plaquette de laisser sortir sa liste. À l'étape précédente, une
liste interne qui s'échappait ruinait un invariant démontré. Cette étape réunit les trois idées : une **valeur**
est un objet qui, une fois construit, ne change plus.

## Deux noms, un seul objet

```java
List<Integer> matin = new ArrayList<>(List.of(3200, 2600));
List<Integer> soir = matin;              // aucune copie : un second nom pour le même objet
soir.set(0, 3300);
System.out.println(matin);               // [3300, 2600]
```

Une variable ne contient pas l'objet, elle contient une **référence** : l'endroit où il se trouve. L'opérateur `=`,
le passage d'un argument, l'affectation d'un champ, un `return`, `add` ou `put` copient la référence, jamais
l'objet. Deux références vers le même objet sont des **alias**. (En PHP, un tableau se copie à l'affectation,
mais un objet se comporte comme ici.)

`a == b` demande « est-ce le même objet ? », `a.equals(b)` demande « ont-ils le même contenu ? ».

Quand une donnée a changé « toute seule », trois questions mènent au coupable :

1. Quel objet a changé, et quelles autres variables ou quels champs le désignent ? `==` répond.
2. Où la référence a-t-elle été transmise sans copie ?
3. Qui appelle dessus une méthode qui modifie (`set`, `put`, `add`…) ? Ce code est souvent loin du symptôme.

## La clé perdue

```java
Set<List<String>> lots = new HashSet<>();
List<String> lot = new ArrayList<>(List.of("W1", "W2"));
lots.add(lot);
lot.add("W3");
System.out.println(lots.contains(lot) + " " + lots);   // false [[W1, W2, W3]]
```

L'ensemble contient le lot et ne le trouve pas. Il l'a rangé dans une case choisie d'après son `hashCode` du
moment. Le contenu a changé, donc le `hashCode` aussi : la recherche échoue. Chercher l'ancien contenu échoue
également : le `hashCode` est le bon, mais `equals` compare avec le contenu d'aujourd'hui. Une `HashMap` a le même
défaut avec ses clés. Une clé doit être une valeur.

## Écrire une classe vraiment immuable

```java
public record Lot(String reference, List<String> puces) {
    public Lot {
        if (reference == null || reference.isBlank()) throw new IllegalArgumentException("référence vide");
        puces = List.copyOf(puces);                     // c'est la copie qui devient le composant
        if (puces.isEmpty()) throw new IllegalArgumentException("lot vide");
    }
}
```

Quatre règles :

- les champs sont `private final` et la classe est `final` (un record l'est d'office) ;
- aucune méthode ne modifie l'objet ;
- **à l'entrée**, on copie tout objet modifiable reçu, puis on vérifie la copie ;
- **à la sortie**, on ne donne jamais un objet interne modifiable. Ici, `puces()` peut rendre la liste telle
  quelle, car elle refuse toute modification.

| Écriture | Résultat |
|---|---|
| `new ArrayList<>(l)`, `new HashMap<>(m)` | une copie modifiable |
| `List.copyOf(l)`, `Map.copyOf(m)` | une copie non modifiable (`null` refusé ; `Map.copyOf` ne garde pas l'ordre) |
| `Collections.unmodifiableList(l)` | une **vue** : elle refuse `add`, mais montre les changements faits à `l` |

Ces copies sont **superficielles** : la liste est neuve, ses éléments sont les mêmes objets. Avec des `String`,
des `Integer` ou des records immuables, c'est suffisant. Avec une `List<List<Integer>>`, il faut copier aussi
chaque liste intérieure : `grille.stream().map(List::copyOf).toList()`.

## Faire évoluer une valeur

« Modifier » une valeur, c'est en construire une autre. La méthode suivante s'ajoute au record `Lot` :

```java
public Lot avecPuce(String id) {
    List<String> suite = new ArrayList<>(puces);        // copie modifiable, connue de cette seule méthode
    suite.add(id);
    return new Lot(reference, suite);                   // le constructeur revérifie tout
}
```

Après `Lot b = a.avecPuce("W9");`, `a` est intact et `b` est un autre lot. L'erreur classique est d'écrire
`a.avecPuce("W9");` sans garder le résultat : rien n'est signalé, et rien n'a changé.

## Garder l'historique

Un programme a bien besoin que quelque chose bouge. Ce sera la **variable**, pas l'objet, par exemple
`courant = courant.avecPuce("W9");`. Si tu gardes aussi l'ancienne valeur, tu as un historique gratuit : une liste de
versions, ou une version qui connaît la précédente. Attention : une même `ArrayList` d'historique partagée entre
deux versions serait de nouveau un alias.

Un record compare tous ses composants. Quand une classe porte une donnée qui ne fait pas partie de sa valeur (un
historique, par exemple), écris une classe `final`, avec un `equals` et un `hashCode` limités à la valeur qu'elle
représente : c'est la fonction d'abstraction de l'étape 2.

## Ce que ça rapporte, ce que ça coûte

Une valeur se partage sans copie, puisque personne ne peut la modifier. Elle sert de clé sans danger. Ses
invariants se vérifient à un seul endroit, le constructeur, et restent vrais pour toujours.

Le coût : chaque évolution recopie. Ajouter 100 000 puces une à une avec `avecPuce` copierait 1 + 2 + 3 + …
éléments, environ cinq milliards. On remplit donc une `ArrayList` **locale**, que personne d'autre ne connaît, puis
on construit la valeur une seule fois. L'étape 7 montrera des structures qui évitent même ces copies.
