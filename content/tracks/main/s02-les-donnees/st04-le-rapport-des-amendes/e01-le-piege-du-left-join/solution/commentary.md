- `COUNT(*)` compte les **lignes** : la ligne complétée par des `NULL` en est une. `COUNT(f.id)` compte les valeurs
  **non nulles** de `f.id` : 0 pour Garnier.
- Une condition sur la table de droite placée dans `WHERE` s'applique **après** la jointure : sur la ligne de
  Garnier, `f.paid_at IS NULL` est vrai (tout est `NULL`)… mais un conducteur dont toutes les amendes sont payées,
  lui, disparaît. Placée dans `ON`, elle choisit seulement quelles amendes relier.
- `SUM` d'aucune valeur vaut `NULL`, pas 0 : `COALESCE(SUM(f.amount), 0)` remplace l'absence par 0.
