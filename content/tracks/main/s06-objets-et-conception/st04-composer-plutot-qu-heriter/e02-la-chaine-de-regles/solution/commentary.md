La boucle **réaffecte** `$price` à chaque tour : chaque règle reçoit le résultat de la précédente. Comme `Price` est
immuable, le prix reçu en paramètre n'est jamais modifié ; seule la variable locale pointe vers des prix successifs.

Sans règle, la boucle ne tourne pas et le prix est renvoyé tel quel : aucun cas particulier à écrire.

Parce que `ChainedRules` est une `PricingRule`, une chaîne peut contenir une autre chaîne : l'assemblage se compose
à l'infini, sans que le code appelant change.
