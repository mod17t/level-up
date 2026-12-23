**Une signature, pas un secret caché** : le jeton reste lisible, mais personne ne peut en fabriquer un sans le
secret du serveur. Changer l'identifiant, la date ou le nonce change la signature attendue.

**La comparaison en temps constant** : `===` s'arrête au premier caractère différent ; mesurée sur des milliers
d'essais, cette durée laisse deviner la signature caractère par caractère. `hash_equals` compare toujours toute
la chaîne.

**Une expression régulière stricte** : `^…$` avec le modificateur `D` (sinon `$` accepte un saut de ligne final),
des minuscules seulement, pas de zéro en tête. Tout ce qui n'a pas exactement la forme émise est refusé avant
même de calculer la signature.

**L'ordre des vérifications** : forme, signature, date, usage. Vérifier l'usage avant la signature dirait à un
attaquant quels nonces existent ; marquer le nonce comme utilisé avant d'avoir tout vérifié laisserait un essai
falsifié « brûler » le vrai lien du conducteur.

**Les erreurs de l'appelant** : un nonce mal formé à l'émission est un bug du code appelant, signalé par une
`InvalidArgumentException`, distincte des refus de jeton, qui viennent de l'extérieur.
