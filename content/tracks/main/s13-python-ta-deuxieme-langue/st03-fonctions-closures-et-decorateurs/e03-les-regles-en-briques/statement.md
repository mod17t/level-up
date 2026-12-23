## Ticket VOL-1232 · Les règles en briques

Les règles d'acceptation d'un colis sont un long `if/elif`. Remplace-les par des **règles** : une règle est une
fonction qui reçoit un colis (un dict) et renvoie `True` s'il est acceptable. Dans `regles.py`, complète :

- `poids_max(limite)` : une règle qui accepte les colis dont `"poids"` est inférieur ou égal à `limite` ;
- `zones_desservies(zones)` : une règle qui accepte les colis dont `"zone"` est dans `zones` (n'importe quel
  itérable de noms). Les zones sont **lues une fois**, quand la règle est fabriquée : si l'appelant modifie sa
  liste ensuite, la règle ne change pas ;
- `toutes_ces_regles(*regles)` : une règle qui accepte un colis si **toutes** les règles données l'acceptent
  (sans règle, elle accepte tout) ;
- `refus(colis, regles)` : `regles` est un dict `nom → règle` ; renvoie la liste des noms des règles qui
  refusent le colis, dans l'ordre du dict.

```python
regles = {"poids": poids_max(25), "zone": zones_desservies(["gare", "nord"])}
refus({"poids": 30, "zone": "port"}, regles)    # ["poids", "zone"]
```
