## Ticket FLO-1051 · La moyenne par jour

Le service financier veut repérer les véhicules sous-utilisés. Pour chaque relevé kilométrique, affiche :

- `plate`, `read_on` ;
- `driven` : les kilomètres depuis le relevé précédent du même véhicule ;
- `days` : le nombre de jours depuis ce relevé précédent ;
- `per_day` : `driven / days`, arrondi à une décimale.

Les trois dernières colonnes valent `NULL` sur le premier relevé de chaque véhicule. Trie par `plate`, puis
`read_on`.

La requête de départ calcule déjà `driven` avec une fenêtre nommée. Complète `days` et `per_day`.
