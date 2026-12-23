**`COALESCE(a, b, c)`** renvoie la première valeur non `NULL` de la liste : exactement « le portable, sinon le fixe,
sinon un texte par défaut ».

**L'ordre compte** : `COALESCE(landline, mobile, …)` préférerait le fixe.
