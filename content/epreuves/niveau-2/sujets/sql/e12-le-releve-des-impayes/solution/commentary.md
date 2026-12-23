**Deux jointures** : `fines` porte deux clés étrangères ; chacune se résout par sa propre jointure, vers `drivers` et
vers `vehicles`.

**Trier par une colonne non affichée** : `ORDER BY f.id` est permis même si `id` n'est pas dans le `SELECT`. Il
départage deux amendes de même montant.
