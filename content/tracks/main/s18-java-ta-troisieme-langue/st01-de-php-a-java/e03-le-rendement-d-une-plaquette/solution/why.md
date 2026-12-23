Java choisit le type d'une opération d'après ses opérandes. Deux `int` donnent une multiplication en `int`, qui
déborde en silence avant toute conversion : convertir le résultat ne fait que copier un nombre déjà faux.
Convertir un opérande d'abord fait calculer la multiplication en `long`, assez grand pour le vrai résultat.
