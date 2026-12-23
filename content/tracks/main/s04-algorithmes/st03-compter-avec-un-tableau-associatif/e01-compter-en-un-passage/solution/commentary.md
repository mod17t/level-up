Après la boucle : `['C2' => 3, 'C7' => 2, 'C9' => 1, 'C4' => 1]`, dans l'ordre de première rencontre. `arsort`
trie par valeur décroissante en gardant les clés ; `C9` et `C4` sont à égalité et gardent leur ordre d'origine
(tri stable depuis PHP 8.0) : `C9` avant `C4`.

Pour imposer un ordre à égalité (par exemple par identifiant), il faut un tri avec une fonction de comparaison
qui regarde aussi la clé : c'est l'objet du ticket de l'étape.
