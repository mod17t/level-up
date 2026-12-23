---
title: Classes, records, enums et interfaces
level: 4
kind: procedural
minutes: 9
summary: "Les classes Java (champs privés et finals, constructeurs, encapsulation), les records qui écrivent l'égalité pour toi, les enums qui portent des données et les interfaces avec leurs méthodes par défaut."
seeAlso: [conception.invariants, conception.interfaces, php.enums, python.classes]
---
## Une classe encapsulée

```java
public final class Plaquette {
    private final String id;
    private int rejets;                       // modifiable, mais seulement par les méthodes de la classe

    public Plaquette(String id) {
        if (id == null || id.isBlank()) throw new IllegalArgumentException("identifiant vide");
        this.id = id;
    }

    public String id() { return id; }
    public void rejeter() { rejets++; }
}
```

- `private` est la règle, `final` sur un champ interdit de le réaffecter après le constructeur ;
- le constructeur protège l'**invariant** : aucune `Plaquette` sans identifiant ne peut exister ;
- `final class` interdit l'héritage ; sans `equals`, deux objets ne sont égaux que s'ils sont le **même** objet.

## Les records

```java
public record Puce(String id, int frequence) {
    public Puce {                              // constructeur compact : il valide, l'affectation suit
        if (frequence <= 0) throw new IllegalArgumentException("fréquence : " + frequence);
    }
    public boolean estRapide() { return frequence >= 3000; }
}
```

Un record est une classe **immuable** dont Java écrit le constructeur, les accesseurs (`p.id()`, pas
`getId()`), `equals`, `hashCode` et `toString`. Deux records aux mêmes composants sont égaux.

## Les enums

```java
public enum Categorie {
    PREMIUM(3200), STANDARD(2600), ECO(0);

    private final int frequenceMin;
    Categorie(int frequenceMin) { this.frequenceMin = frequenceMin; }
    public int frequenceMin() { return frequenceMin; }
}
```

Chaque constante est un objet unique (on compare avec `==`) ; `values()` les donne **dans l'ordre de
déclaration**, `valueOf("PREMIUM")` retrouve une constante par son nom.

## Les interfaces

```java
public interface Critere {
    boolean accepte(Puce puce);

    default Critere et(Critere autre) {        // méthode par défaut : un comportement offert à toutes les implémentations
        return puce -> accepte(puce) && autre.accepte(puce);
    }
}
```

Une interface déclare un contrat ; une classe l'implémente avec `implements`. Une interface qui n'a qu'une
méthode abstraite est **fonctionnelle** : une lambda peut l'implémenter.
