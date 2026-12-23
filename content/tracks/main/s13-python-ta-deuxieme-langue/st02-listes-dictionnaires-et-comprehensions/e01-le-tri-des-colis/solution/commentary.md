- Le tuple de tri dit tout l'ordre en une ligne : critère principal, puis départages.
- Le signe moins ne marche que sur des nombres ; pour une chaîne, on trie en plusieurs passes ou on inverse
  tout avec `reverse=True`.
- Un identifiant en dernier critère rend l'ordre **déterministe**, ce qui rend aussi les tests reproductibles.
- Une compréhension sur une liste vide donne une liste vide : pas de cas particulier à écrire.
