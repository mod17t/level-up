- `habituels`, `matin.bancs` et `soir.bancs` sont trois références vers **une** liste. `final` empêche de donner
  une autre liste au champ, mais ne dit rien du contenu de la liste.
- `Collections.unmodifiableList(bancs)` est une vue : elle refuse `add`, mais l'appelant garde la liste
  d'origine. S'il écrit `habituels.add("B9")`, les deux tournées changent encore.
- `matin.avecBanc("B9");` construit bien une tournée avec B9, puis l'abandonne. Aucune erreur n'est signalée :
  c'est le piège des valeurs immuables. Il faut garder le résultat, `matin = matin.avecBanc("B9");` par exemple.
- `avecBanc` ne vérifie rien elle-même. Comme elle construit une `Tournee`, le constructeur s'en charge : une
  règle ajoutée demain dans le constructeur vaudra pour toutes les méthodes « avec… ».
- Copier à la sortie ne sert que si l'objet interne est modifiable. Ici la liste ne l'est pas, et ses éléments
  sont des `String`, immuables elles aussi : on peut la donner à n'importe qui.
