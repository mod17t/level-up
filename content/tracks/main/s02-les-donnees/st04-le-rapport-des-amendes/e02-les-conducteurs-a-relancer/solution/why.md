Parce que `WHERE` s'évalue **avant** le regroupement, ligne par ligne : à ce moment-là, aucun groupe n'existe
encore et `COUNT(*)` n'a pas de valeur. Les conditions sur un agrégat vont dans `HAVING`, évalué une fois les
groupes calculés.
