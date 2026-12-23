- La vérification de `fois` est au niveau des paramètres : l'erreur apparaît à l'import du module, pas en
  production au premier envoi.
- La boucle `for numero in range(1, fois + 1)` rend le numéro de tentative explicite ; `return` sort dès le
  premier succès, quel que soit le résultat (`None` compris).
- `raise` seul relance l'exception en cours, avec sa trace d'origine : c'est la dernière.
- `except sur` attrape seulement les types prévus ; une `ValueError` (un ordre mal formé) traverse : la
  réessayer ne servirait à rien.
- `attente` est injectée : en production `time.sleep` avec un délai croissant, dans les tests une fonction qui
  note les appels. Le test reste instantané.
