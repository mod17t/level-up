## Exemple commenté : la tournée qui change toute seule

Avant de réparer les recettes, l'équipe a retrouvé le même bogue sur un objet plus simple : la tournée de
maintenance, qui dit quels bancs visiter.

```java
final class Tournee {
    final String nom;
    final List<String> bancs;

    Tournee(String nom, List<String> bancs) {
        this.nom = nom;
        this.bancs = bancs;
    }
}

List<String> habituels = new ArrayList<>(List.of("B1", "B4"));
Tournee matin = new Tournee("matin", habituels);
Tournee soir = new Tournee("soir", habituels);
matin.bancs.add("B9");                              // un essai, pour le matin seulement
System.out.println(soir.bancs);                     // [B1, B4, B9]
```

L'enquête suit les trois questions du cours :

1. **Quel objet a changé ?** La liste. `matin.bancs == soir.bancs` répond `true` : c'est un alias.
2. **Où a-t-elle été transmise sans copie ?** Dans le constructeur, avec `this.bancs = bancs`.
3. **Qui la modifie ?** La ligne `matin.bancs.add("B9")`, qui n'a l'air de concerner que le matin.

La version corrigée est une valeur :

```java
public record Tournee(String nom, List<String> bancs) {
    public Tournee {
        bancs = List.copyOf(bancs);
        if (bancs.isEmpty()) throw new IllegalArgumentException("tournée vide");
    }

    public Tournee avecBanc(String banc) {
        List<String> suite = new ArrayList<>(bancs);
        suite.add(banc);
        return new Tournee(nom, suite);
    }
}

Tournee matin = new Tournee("matin", habituels);
Tournee soir = new Tournee("soir", habituels);
Tournee essai = matin.avecBanc("B9");
System.out.println(soir.bancs() + " " + matin.bancs() + " " + essai.bancs());
// [B1, B4] [B1, B4] [B1, B4, B9]
```

- Le constructeur copie **à l'entrée** : la tournée ne dépend plus de la liste `habituels`.
- La copie est non modifiable : `matin.bancs().add("B9")` lève `UnsupportedOperationException`. L'erreur se voit
  à l'endroit où elle est commise, pas le soir.
- L'essai est une **nouvelle** tournée. Celle du matin existe toujours, et tout le monde peut la partager.
