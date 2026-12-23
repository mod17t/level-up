- `Board::header()` est statique : elle ne dépend d'aucun objet et renvoie toujours `Vigie`.
- Deux `new`, donc deux objets, chacun avec son `$camera` (rempli par la promotion du constructeur) et son
  `$seen`, qui démarre à 0.
- `$a->record(3)` puis `$a->record(2)` ajoutent au `$seen` de `$a` : 5. `$b->record(4)` ne touche que celui de
  `$b` : 4. L'erreur fréquente est de croire que `$seen` est partagé, ce qui donnerait 9 aux deux.
