- L'ordre compte : le nouveau nœud doit capturer l'ancienne tête **avant** qu'on la remplace. Dans l'autre ordre,
  `$node->next = $this->head` vaudrait `$node` lui-même, et toute la liste serait perdue.
- Insérer en tête est en O(1), quelle que soit la longueur.
- Accéder au k-ième est en O(k) : une liste chaînée n'a pas d'accès direct. Un tableau fait l'inverse : accès en
  O(1), insertion en tête en O(n).
- L'ajout en fin demande une référence vers la queue, à mettre à jour à chaque modification qui la touche.
