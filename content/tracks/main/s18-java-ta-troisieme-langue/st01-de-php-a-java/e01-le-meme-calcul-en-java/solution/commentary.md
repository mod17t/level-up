- `Double` plutôt que `double` : c'est la seule façon de traduire `?float` mot à mot. La saison montrera mieux
  avec `Optional`, qui oblige l'appelant à traiter l'absence.
- `total / releves.length` serait une division entière : `7 / 2` vaut `3`, et la conversion en `Double`
  arrive trop tard. `10.0 * total` fait passer le calcul en `double` dès le début.
- `long total` : un relevé tient dans un `int`, mais un million de relevés de 3000 mW donnent 3 milliards,
  au-delà de la limite d'un `int`. Le dépassement ne lève aucune erreur, il donne un nombre faux.
- `null` en argument : Java ne vérifie pas qu'une référence n'est pas `null` ; lire `releves.length` lève
  `NullPointerException`.
