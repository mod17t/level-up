- Le `GROUP BY` produit une ligne par véhicule et par mois, avec `SUM(r.cost)` comme total du mois.
- La fenêtre s'applique ensuite à ces lignes : `SUM(SUM(r.cost))` additionne les totaux mensuels, dans l'ordre
  des mois.
- L'année dans la partition fait repartir le cumul à zéro chaque 1er janvier.
- Avec un `ORDER BY`, la fenêtre va par défaut du début de la partition à la ligne courante : c'est le cumul.
