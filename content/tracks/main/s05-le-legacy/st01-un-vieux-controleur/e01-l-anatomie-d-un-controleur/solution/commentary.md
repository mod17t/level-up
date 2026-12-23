- ZF1 relie l'adresse au code par convention : module `fleet`, contrôleur `tco` → `Fleet_TcoController`, action
  `show` → `showAction()`, puis des paires paramètre/valeur.
- La vue est séparée : `views/scripts/tco/show.phtml` lit les variables rangées dans `$this->view`.
- `'id = ' . $id` colle une saisie dans du SQL : injection. ZF1 offre pourtant `$table->find($id)` ou
  `fetchRow($table->select()->where('id = ?', $id))`, qui passent la valeur à part.
- 2 592 000 = 30 × 24 × 3 600 : des mois de 30 jours. Entre le 1er janvier et le 1er mars (59 jours), on obtient
  1,97 mois, tronqué à **1** par `(int)`.
- En PHP 8, diviser par zéro lève `DivisionByZeroError`, même avec des nombres à virgule.
