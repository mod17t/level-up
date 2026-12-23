## Le pont avec la saison 6

Tu as écrit en PHP des classes qui protègent leurs invariants, des interfaces et des enums. Java a tout cela,
avec deux outils de plus : le **record**, une classe de données immuable écrite en une ligne, et des enums qui
sont de vrais objets avec champs et méthodes.

## Une classe encapsulée

```java
public final class Lot {
    private final String reference;
    private final List<String> plaquettes = new ArrayList<>();

    public Lot(String reference) {
        if (reference == null || reference.isBlank()) {
            throw new IllegalArgumentException("référence vide");
        }
        this.reference = reference;
    }

    public void ajouter(String plaquette) {
        plaquettes.add(plaquette);
    }

    public List<String> plaquettes() {
        return List.copyOf(plaquettes);        // une copie non modifiable, pas la liste interne
    }
}
```

- `private` : seul le code de la classe touche au champ ; `final` : le champ ne change plus après le
  constructeur. Mais `final` ne gèle pas l'**objet** désigné : une liste `final` reste modifiable ;
- le constructeur est la porte d'entrée unique : il refuse ce qui violerait un invariant ;
- renvoyer `plaquettes` directement donnerait à l'appelant la main sur la liste interne. `List.copyOf` et
  `Collections.unmodifiableList` évitent cette fuite. La différence : `List.copyOf` renvoie une **copie** figée,
  `Collections.unmodifiableList` une **vue** en lecture seule, qui montre les ajouts faits ensuite à la liste
  interne.

## Les records

```java
public record Mesure(String puce, int frequence) {
    public Mesure {
        if (frequence <= 0) throw new IllegalArgumentException("fréquence invalide : " + frequence);
        puce = puce.trim();                     // on peut réaffecter le paramètre avant l'affectation au champ
    }
}
```

Java écrit le constructeur, les accesseurs `puce()` et `frequence()`, `equals`, `hashCode` et `toString`
(`Mesure[puce=W1, frequence=3000]`). Le **constructeur compact** n'a pas de parenthèses : il valide, peut
normaliser les paramètres, et Java affecte les champs à la fin. Les champs d'un record sont toujours `final`.

## Les enums

Une constante d'enum est un objet unique, créé une fois : on compare avec `==`, et `switch` les reconnaît.
Un enum peut avoir des champs, un constructeur (toujours privé) et des méthodes. `values()` renvoie les
constantes dans l'ordre de déclaration, `valueOf("ECO")` retrouve une constante par son nom et lève
`IllegalArgumentException` pour un nom inconnu.

## Les interfaces

```java
public interface Filtre {
    boolean garde(Mesure m);

    default Filtre sauf(Filtre autre) {               // offerte à toutes les implémentations
        return m -> garde(m) && !autre.garde(m);
    }

    static Filtre frequenceMin(int mhz) {             // fabrique appelée Filtre.frequenceMin(3000)
        return m -> m.frequence() >= mhz;
    }
}
```

Une méthode `default` a un corps dans l'interface ; une méthode `static` appartient à l'interface elle-même.
Une interface qui n'a qu'une méthode abstraite peut être implémentée par une **lambda** (`m -> …`) : c'est
une classe anonyme écrite en une ligne, que l'étape 5 détaillera.
