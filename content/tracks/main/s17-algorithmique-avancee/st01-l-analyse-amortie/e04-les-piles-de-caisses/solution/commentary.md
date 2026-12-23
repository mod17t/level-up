- `portee` : une colonne qui n'est pas plus haute que la nouvelle ne pourra plus jamais arrêter un regard
  futur (la nouvelle l'arrêterait avant). On la dépile ; la pile garde des hauteurs strictement décroissantes,
  et son sommet est la première colonne plus haute à gauche.
- `plus_grand_rectangle` : un rectangle ouvert de hauteur `h` reste possible tant que les colonnes ne
  descendent pas sous `h`. Quand une colonne plus basse arrive, il se ferme : sa largeur va de son début
  jusqu'à la colonne courante. Le nouveau rectangle hérite du début du dernier fermé.
- La colonne fictive de hauteur 0 ajoutée à la fin ferme tous les rectangles restants. On l'ajoute à une
  copie (`hauteurs + [0]`), pas à la liste reçue.
- Chaque colonne entre une fois dans la pile et en sort au plus une fois : 2n opérations au plus, O(n), même
  si un seul tour du `for` peut dépiler des milliers de colonnes.
