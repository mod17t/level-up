---
title: Exceptions, ressources et Optional
level: 4
kind: conceptual
minutes: 8
summary: "Exceptions vérifiées et non vérifiées, try-with-resources qui ferme une ressource dans tous les cas, finally, et Optional pour dire qu'une valeur peut manquer au lieu de renvoyer null."
seeAlso: [conception.exceptions, python.bases, java.classes]
---
## Deux familles

- **Non vérifiées** (`RuntimeException` et ses filles : `IllegalArgumentException`, `IllegalStateException`,
  `NullPointerException`…) : une erreur de programmation ou un argument invalide ; rien n'oblige à les
  déclarer ;
- **vérifiées** (`Exception` hors `RuntimeException`, comme `IOException`) : un échec **attendu** que
  l'appelant doit traiter. Le compilateur exige qu'on les attrape ou qu'on les déclare : `throws IOException`.

```java
public final class CalibrageInvalideException extends Exception {
    private final int ligne;
    public CalibrageInvalideException(int ligne, String message) {
        super("ligne " + ligne + " : " + message);
        this.ligne = ligne;
    }
    public int ligne() { return ligne; }
}
```

On attrape le type **précis**, on garde la cause en enveloppant (`new X("…", cause)`), et on ne laisse jamais
un `catch` vide.

## Fermer une ressource dans tous les cas

```java
try (Sonde sonde = banc.ouvrir(position)) {
    return sonde.mesurer();
}                                   // sonde.close() est appelé ici, même si mesurer() lève une exception
```

Le `try` avec ressources fonctionne avec tout `AutoCloseable` ; plusieurs ressources se ferment dans l'ordre
inverse de leur ouverture. Un bloc `finally` s'exécute lui aussi dans tous les cas, **après** le calcul de la
valeur d'un `return`.

## null et Optional

Une référence peut valoir `null` ; appeler une méthode dessus lève `NullPointerException`. Pour dire « il peut
ne pas y avoir de résultat », une méthode renvoie `Optional<T>` :

```java
Optional<Integer> seuil = calibrage.valeur("seuil");
int s = seuil.orElse(3000);                          // valeur par défaut
seuil.ifPresent(v -> journal.add("seuil " + v));
```

`Optional.empty()`, `Optional.of(v)` (refuse `null`) et `Optional.ofNullable(v)` le créent. On ne l'utilise
pas pour un champ ni un paramètre, et on évite `get()` sans vérification.
