## Exemple commenté : le réglage qui dit où chercher

L'ancienne fonction PHP qui lisait un réglage :

```php
function readSetting(array $settings, string $key): ?int
{
    if (!array_key_exists($key, $settings)) {
        return null;
    }
    $value = trim($settings[$key]);
    if (!ctype_digit($value)) {
        throw new RuntimeException("réglage $key invalide");
    }
    return (int) $value;
}
```

Sa traduction en Java :

```java
public static Optional<Integer> lireReglage(Map<String, String> reglages, String cle)
        throws ReglageInvalideException {
    String texte = reglages.get(cle);
    if (texte == null) {
        return Optional.empty();
    }
    try {
        return Optional.of(Integer.parseInt(texte.trim()));
    } catch (NumberFormatException e) {
        throw new ReglageInvalideException("réglage " + cle + " non entier : " + texte, e);
    }
}
```

Ce qui a changé :

1. `?int` devient `Optional<Integer>` : une clé absente donne `Optional.empty()`, pas `null`.
2. `ReglageInvalideException` hérite d'`Exception` : elle est **vérifiée**, d'où le `throws` dans la
   signature. Tout appelant devra l'attraper ou l'annoncer à son tour.
3. `ctype_digit` n'a pas d'équivalent direct : on tente la conversion et on attrape **seulement**
   `NumberFormatException`, l'échec attendu.
4. Le message nomme la clé et la valeur fautive, et l'exception d'origine est gardée comme **cause**.
