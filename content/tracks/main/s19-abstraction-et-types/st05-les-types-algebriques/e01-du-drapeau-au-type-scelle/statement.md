## Exemple commenté : du drapeau au type scellé

Chaque plaquette reçoit un verdict : acceptée (avec son numéro de lot), refusée (avec un motif) ou à retester (avec le
nombre d'essais qui restent). La première version datait d'avant le troisième cas :

```java
public record Verdict(boolean acceptee, int lot, String motif) {}

static String etiquette(Verdict v) {
    return v.acceptee() ? "lot " + v.lot() : "rebut : " + v.motif();
}
```

Pour « à retester », quelqu'un a écrit `new Verdict(false, 0, null)`. L'étiquette imprimée disait `rebut : null`, et
une plaquette encore bonne est partie à la poubelle. La nouvelle version :

```java
public sealed interface Verdict {
    record Acceptee(int lot) implements Verdict {}
    record Refusee(String motif) implements Verdict {}
    record ARetester(int essaisRestants) implements Verdict {}
}

static String etiquette(Verdict verdict) {
    return switch (verdict) {
        case Verdict.Acceptee(int lot) -> "lot " + lot;
        case Verdict.Refusee(String motif) -> "rebut : " + motif;
        case Verdict.ARetester(int essais) when essais == 1 -> "dernier essai";
        case Verdict.ARetester(int essais) -> "encore " + essais + " essais";
    };
}
```

Ce qui a changé :

1. Un drapeau `boolean` ne sait dire que deux choses. L'interface scellée **nomme** chaque situation : il y en a trois.
2. Chaque cas ne porte que **ses** données. Un lot sans plaquette acceptée, ou un motif sans refus, ne s'écrit plus.
3. Le `switch` ouvre chaque record et nomme son composant. Aucun appel à un accesseur, aucun champ qui n'a pas de sens
   dans la branche.
4. Le cas « à retester » a deux branches : la plus précise d'abord, avec `when`, puis la générale.
5. Pas de `default`, et pourtant le code compile : la liste des cas est fermée, et elle est couverte.
