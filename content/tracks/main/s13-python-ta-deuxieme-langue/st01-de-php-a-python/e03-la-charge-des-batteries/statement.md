## Ticket VOL-1213 · La charge des batteries

Porte en Python le rapport de batteries de l'ancien script PHP, et complète-le. Écris
`rapport_batteries(releves)` dans `batteries.py`. Chaque relevé est un dict
`{"robot": "R-07", "charge": 82.0}` (charge en pourcentage). La fonction renvoie un dict :

- `"moyenne"` : la moyenne des charges arrondie au dixième (`round(…, 1)`), ou `None` s'il n'y a aucun relevé ;
- `"faibles"` : les robots dont la charge est **strictement** inférieure à 20, triés par identifiant, sans
  doublon ;
- `"pleins"` : le nombre de relevés à 100 % exactement.

Une charge hors de l'intervalle 0 à 100 (bornes comprises) est une erreur de capteur : la fonction lève
`ValueError` avec le message `charge hors limites : <robot>` (par exemple `charge hors limites : R-12`), sans
renvoyer de rapport.

Le code de départ contient la structure : complète les parties marquées `À FAIRE`.
