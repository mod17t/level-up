Le `WHERE` s'évalue après la jointure. Une condition comme `f.paid_at IS NULL` (ou `f.amount > 50`) est fausse ou
inconnue sur les lignes de conducteurs qui n'ont pas d'amende correspondante, ou dont les amendes ne passent pas le
filtre : ces conducteurs sont écartés, exactement comme avec une jointure interne. Dans le `ON`, la condition dit
seulement quelles lignes de droite relier ; la ligne de gauche est gardée de toute façon.
