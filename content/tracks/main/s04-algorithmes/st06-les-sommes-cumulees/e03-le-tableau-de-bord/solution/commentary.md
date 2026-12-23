- Le constructeur construit les sommes cumulées une fois ; `between` et `busiestWindow` ne relisent jamais les
  minutes elles-mêmes.
- `between` **ramène les bornes** à la journée avant de lire : `max($from, 0)` et `min($to, $minutes - 1)`.
  Après ce recadrage, `$from > $to` couvre tous les cas vides (plage inversée, entièrement avant ou après la
  journée, journée vide).
- `busiestWindow` compare les `n - length + 1` fenêtres possibles, chacune en O(1) : O(n) au total, même pour
  une fenêtre de 50 000 minutes. Le `>` strict garde la fenêtre la plus tôt à égalité, et `$bestCount = -1`
  accepte une première fenêtre sans aucun événement.
- Une fenêtre glissante (ajouter la minute qui entre, retirer celle qui sort) aurait le même coût ; les sommes
  cumulées servent en plus à toutes les questions de plage.
