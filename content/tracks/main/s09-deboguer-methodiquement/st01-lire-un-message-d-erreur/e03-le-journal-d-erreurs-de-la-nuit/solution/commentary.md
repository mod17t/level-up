Chaque trace raconte une situation réelle :

1. **Division par zéro** (ligne 15, appelée depuis `bestAttack`) : une équipe inscrite sans match. La moyenne de
   zéro match se définit (0 ici) et se traite avant la division.
2. **Avertissement puis `TypeError`** : l'erreur fatale est levée ligne 13, mais la valeur fautive (`null`) est
   **née** ligne 12, avec l'avertissement « Undefined array key ». La cause est une équipe inconnue : on la refuse
   explicitement, avec un message qui dit laquelle. `array_key_exists` plutôt que `isset`, pour ne pas confondre une
   équipe absente avec une valeur nulle.
3. **Type de retour** : `bestAttack` renvoyait `null` sans le dire. Le type `?string` rend ce cas visible à
   l'appelant (et à PHPStan, saison 7).

Au passage, `bestAttack` ne recalcule plus la moyenne de la meilleure équipe à chaque tour, et convertit les clés en
chaînes : une équipe nommée `1789` devient une clé entière dans un tableau PHP, ce qui casserait les types stricts.
