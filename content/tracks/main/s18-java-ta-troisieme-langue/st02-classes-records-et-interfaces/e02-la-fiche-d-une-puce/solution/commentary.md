- Les vérifications viennent **avant** la normalisation : `id.trim()` sur un identifiant `null` lèverait
  `NullPointerException` au lieu du message attendu.
- `id = id.trim().toUpperCase(Locale.ROOT)` réaffecte le **paramètre** ; Java copie ensuite les paramètres
  dans les champs. C'est la valeur normalisée qui est stockée, et donc elle qui compte pour `equals`,
  `hashCode` et `toString`.
- `Locale.ROOT` : sans lui, `toUpperCase` dépend de la langue de la machine (en turc, `i` devient `İ`).
- `frequence * 1000.0 / consommation` : le `1000.0` passe le calcul en `double` avant la division. Écrire
  `frequence / consommation * 1000` donnerait `0` pour 3000 MHz et 5000 mW.
- La règle de consommation est testée en premier dans `categorie()` : elle l'emporte sur la fréquence.
