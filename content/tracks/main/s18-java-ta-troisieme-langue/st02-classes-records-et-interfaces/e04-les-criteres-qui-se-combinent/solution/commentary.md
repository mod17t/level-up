- Chaque fabrique renvoie une lambda : `Critere` n'a qu'une méthode abstraite, `accepte`, donc
  `puce -> …` en est une implémentation complète.
- Dans `et`, `accepte(puce)` est appelé sur `this`, le critère sur lequel on a appelé `et`. La lambda capture
  `this` et `autre` : le critère combiné garde une référence vers ses deux parties.
- `&&` et `||` évaluent le second critère seulement si nécessaire : un critère coûteux (ou qui lèverait une
  exception) placé en second n'est pas interrogé pour rien.
- `non()` inverse le résultat ; `Critere.categorie(Categorie.REBUT).non()` se lit comme une phrase.
- `toutes` est une méthode par défaut : chaque critère, y compris les combinaisons, sait filtrer une liste
  sans réécrire la boucle.
