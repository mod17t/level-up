## Ticket VOL-1223 · Les tournées par quartier

Écris `preparer(colis)` dans `tournees.py`. Chaque colis est un dict
`{"id": "C-104", "quartier": "Gare", "poids": 3.2, "priorite": 2}` (priorité de 1 à 3, 3 = urgent).

Un robot porte au plus **25 kg** : un colis de plus de 25 kg (strictement) ne part pas en robot. La fonction
renvoie un dict :

- `"quartiers"` : une **liste** de dicts `{"quartier": …, "colis": […], "poids": …}`, un par quartier qui a au
  moins un colis transportable :
  - `"colis"` : les identifiants, priorité la plus haute d'abord, puis par identifiant ;
  - `"poids"` : le poids total des colis du quartier, arrondi au centième (`round(…, 2)`) ;
  - les quartiers sont rangés par poids **arrondi** décroissant (celui qu'on affiche), puis par nom.
- `"trop_lourds"` : les identifiants des colis de plus de 25 kg, triés.

Les noms de quartiers sont comparés tels quels (`"Gare"` et `"gare"` sont deux quartiers différents).

```python
preparer([
    {"id": "C-2", "quartier": "Gare", "poids": 4.0, "priorite": 1},
    {"id": "C-7", "quartier": "Port", "poids": 30.0, "priorite": 3},
    {"id": "C-1", "quartier": "Gare", "poids": 2.5, "priorite": 3},
])
# {"quartiers": [{"quartier": "Gare", "colis": ["C-1", "C-2"], "poids": 6.5}], "trop_lourds": ["C-7"]}
```
