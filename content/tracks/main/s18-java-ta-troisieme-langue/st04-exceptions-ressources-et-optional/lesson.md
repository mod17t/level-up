## Le pont avec PHP et Python

`try`, `catch`, `finally` et `throw` existent en PHP et en Python. Java ajoute une règle que le compilateur fait
respecter : certaines exceptions doivent être **traitées ou annoncées**.

## Vérifiées ou non vérifiées

```java
public final class ReglageInvalideException extends Exception {        // vérifiée : hérite d'Exception
    public ReglageInvalideException(String message) {
        super(message);
    }
}

public static int lireSeuil(String texte) throws ReglageInvalideException {
    try {
        return Integer.parseInt(texte.trim());
    } catch (NumberFormatException e) {                                  // non vérifiée : RuntimeException
        throw new ReglageInvalideException("seuil non entier : " + texte);
    }
}
```

- une exception **vérifiée** décrit un échec que l'appelant doit prévoir (fichier absent, réglage invalide) :
  toute méthode qui peut la laisser sortir l'annonce avec `throws`, et le compilateur refuse un appel qui ne
  la traite pas ;
- une exception **non vérifiée** (`RuntimeException` et ses filles) signale le plus souvent une erreur de
  programmation ou un argument impossible : `IllegalArgumentException`, `IllegalStateException`,
  `NullPointerException` ;
- on attrape le type **précis** qu'on sait traiter ; un `catch (Exception e)` avalerait aussi les bogues ;
- en enveloppant une exception dans une autre, on garde la cause : `new X("…", e)`.

## Rendre une ressource dans tous les cas

```java
try (Sonde sonde = banc.ouvrir("A3")) {
    return sonde.mesurer();
}
```

Tout objet `AutoCloseable` déclaré entre les parenthèses du `try` est fermé à la sortie du bloc, que le bloc
se termine normalement, par un `return` ou par une exception. Plusieurs ressources se ferment dans l'ordre
**inverse** de leur ouverture. Si l'ouverture elle-même échoue, il n'y a rien à fermer.

`finally` s'exécute lui aussi dans tous les cas, **après** que la valeur d'un `return` a été calculée. Il sert
encore pour ce qui n'est pas une ressource (remettre un compteur, déverrouiller).

## Optional plutôt que null

```java
public Optional<Integer> valeur(String cle) {
    return Optional.ofNullable(reglages.get(cle));     // vide si la clé est absente
}

int seuil = calibrage.valeur("seuil").orElse(3000);
calibrage.valeur("marge").ifPresent(m -> journal.add("marge " + m));
String affiche = calibrage.valeur("seuil").map(v -> v + " MHz").orElse("non réglé");
```

`Optional` dit dans le **type** que la valeur peut manquer. `get()` sur un `Optional` vide lève
`NoSuchElementException` : on préfère `orElse`, `orElseThrow`, `map` et `ifPresent`. On l'utilise comme
type de retour, pas pour un champ ni un paramètre.
