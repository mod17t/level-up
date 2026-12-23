- `if not releves:` est l'idiome Python pour « vide ».
- La différence entre `/` et `//` est la première source de bogues d'une traduction depuis PHP.
- Les méthodes qui modifient sur place (`list.sort`, `list.append`) renvoient `None` : on ne les met pas dans
  une expression.
- Le typage fort de Python transforme une donnée sale (`"82"`) en erreur immédiate au lieu d'un résultat faux :
  c'est un avantage, à condition de valider les entrées.
