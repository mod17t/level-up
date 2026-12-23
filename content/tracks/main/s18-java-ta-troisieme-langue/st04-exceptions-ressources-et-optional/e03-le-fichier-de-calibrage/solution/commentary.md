- Le numéro de ligne avance pour **chaque** ligne, avant de décider de l'ignorer : l'erreur désigne la ligne
  telle qu'on la voit dans l'éditeur.
- `indexOf('=')` coupe au premier `=` : `seuil = a=b` donne la clé `seuil` et la valeur `a=b` (non entière).
- L'ordre des vérifications est celui de l'énoncé ; la conversion vient en dernier, dans un `try` court qui
  n'attrape que `NumberFormatException` et la traduit en erreur de calibrage avec le numéro de ligne.
- Le constructeur est privé : la seule façon d'obtenir un `Calibrage` est `lire`, qui l'a validé.
  `Map.copyOf` rend les réglages non modifiables.
- `valeur` renvoie `Optional.ofNullable(get(cle))` : vide pour une clé absente. `valeurOu` la réutilise avec
  `orElse`, sans `if` ni `null`.
