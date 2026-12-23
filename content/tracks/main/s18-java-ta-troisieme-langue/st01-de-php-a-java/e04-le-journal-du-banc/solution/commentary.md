- `split(";", -1)` garde les champs vides en fin de ligne : `"W1;OK;"` donne trois champs, dont le dernier vide
  (sans `-1`, Java les supprime et la ligne paraîtrait avoir deux champs ; elle serait invalide de toute façon,
  mais le compte des champs reste juste dans tous les cas).
- La conversion est isolée dans une petite méthode qui renvoie `null` pour « pas une fréquence valide » :
  `Integer.parseInt` lève `NumberFormatException` sur `"3 000"`, `"3125.5"` ou `""`, et le `try` reste court.
- Les verdicts se comparent avec `equals` : les champs viennent de `split`, ce sont de nouveaux objets, et `==`
  répondrait `false` même pour `"OK"`.
- La somme est un `long` et la moyenne se calcule en `double` (`(double) somme / bonnes`) : sans conversion,
  la division serait entière et `3112.5` deviendrait `3112.0`.
- `Locale.ROOT` impose le point décimal : sur une machine réglée en français, `String.format("%.1f", …)`
  écrirait `3112,5`.
