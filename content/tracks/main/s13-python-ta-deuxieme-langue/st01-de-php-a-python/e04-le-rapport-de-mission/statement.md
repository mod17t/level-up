## Ticket VOL-1214 · Le rapport de mission

Chaque robot écrit une ligne par mission dans un journal :

```text
# journal du 14 mars
R-07;2027-03-14T08:12;livre;1.8
R-12;2027-03-14T08:15;echec;0.4
R-07;2027-03-14T09:02;livre;2.35
```

Les champs sont séparés par `;` : robot, horodatage, statut (`livre` ou `echec`), distance parcourue en km.
Écris `resumer(lignes)` dans `rapport.py`. `lignes` est une liste de chaînes (sans retour à la ligne final).

- Les lignes vides (ou faites seulement d'espaces) et celles qui commencent par `#` sont ignorées.
- Une ligne est **invalide** si elle n'a pas exactement 4 champs, si le robot est vide, si le statut n'est ni
  `livre` ni `echec`, ou si la distance n'est pas un nombre fini positif ou nul, écrit comme un nombre Python
  (`12`, `3.5`, `1e-1` : le séparateur décimal est le point). Les espaces autour de chaque champ ne comptent
  pas. L'horodatage n'est pas vérifié.
- La fonction renvoie un dict :
  - `"robots"` : pour chaque robot, `{"livres": …, "echecs": …, "km": …}`, la distance totale arrondie au
    centième (`round(…, 2)`) ; les robots apparaissent **par ordre d'identifiant** ;
  - `"invalides"` : les numéros des lignes invalides (la première ligne de la liste a le numéro 1), dans
    l'ordre.

Pour le journal ci-dessus :

```python
{"robots": {"R-07": {"livres": 2, "echecs": 0, "km": 4.15}, "R-12": {"livres": 0, "echecs": 1, "km": 0.4}},
 "invalides": []}
```
