Chaque contrôle répond à une attaque :

- **La forme** : un motif strict sur l'alphabet base64url, puis `base64_decode(..., true)`, qui refuse ce qu'il ne
  connaît pas. `json_decode` sans `true` distingue un objet (`stdClass`) d'une liste ou d'une valeur simple.
- **L'algorithme** : comparé à la valeur que **le serveur** attend. Lire `alg` dans le jeton pour choisir la
  vérification, c'est laisser l'attaquant choisir `none`.
- **La signature avant les dates** : tant que la signature n'est pas vérifiée, les déclarations sont du texte écrit
  par n'importe qui. Les dates et l'audience ne se lisent qu'ensuite, et `hash_equals` évite une comparaison dont la durée trahirait le nombre de caractères justes.
- **Les types** : `exp` en chaîne ou en flottant est refusé ; un contrôle souple (`$now < $claims['exp']`)
  comparerait n'importe quoi.
- **L'audience** : un jeton émis pour `scene-admin` ne vaut rien sur `scene-api`.

En production, on utilise une bibliothèque éprouvée (lcobucci/jwt, firebase/php-jwt), **configurée** avec
l'algorithme attendu ; savoir ce qu'elle vérifie permet de la configurer correctement.
