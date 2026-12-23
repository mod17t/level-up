## Pourquoi c'est important

« Combien de fois chaque… ? » est l'une des questions les plus fréquentes d'un logiciel : combien d'événements par
caméra, de ventes par produit, de connexions par utilisateur. La réponse tient en trois lignes et un passage, grâce
au tableau associatif utilisé comme **compteur**.

## Le compteur

```php
$plays = [];
foreach ($history as $song) {
    $plays[$song] ??= 0;   // première rencontre : la case est créée à 0
    $plays[$song]++;
}
// ['Blue' => 3, 'Clair' => 1, …]
```

- La **clé** est ce qu'on compte ; la **valeur**, le nombre de fois.
- `??=` n'affecte que si la case n'existe pas (ou vaut `null`) : pas d'avertissement « Undefined array key ».
- `array_count_values($history)` fait la même chose en une ligne, pour une liste de chaînes ou d'entiers.

Le coût : un passage, chaque mise à jour en O(1), soit **O(n)**. Comparer chaque élément à tous les autres
coûterait O(n²).

## Trier un tableau associatif

| Fonction | Trie par | Ordre | Garde les clés |
|---|---|---|---|
| `sort` / `rsort` | valeur | croissant / décroissant | non |
| `asort` / `arsort` | valeur | croissant / décroissant | oui |
| `ksort` / `krsort` | clé | croissant / décroissant | oui |
| `uasort` | valeur, avec ta fonction | à toi de choisir | oui |
| `uksort` | clé, avec ta fonction | à toi de choisir | oui |

Pour un critère sur la valeur **et** la clé (par exemple : nombre décroissant, puis nom croissant), aucune
fonction toute faite ne suffit. Une méthode simple : passer par une liste de paires, la trier avec `usort`, puis
reconstruire le tableau.

```php
$pairs = [];
foreach ($plays as $song => $n) { $pairs[] = [$song, $n]; }
usort($pairs, fn ($a, $b) => $b[1] <=> $a[1] ?: strcmp($a[0], $b[0]));
```

`strcmp` compare deux chaînes ; il évite un piège : une clé comme `'12'` est stockée comme l'**entier** 12 par
PHP.

## Garder les k premiers

`array_slice($tableau, 0, $k, true)` garde les k premiers éléments ; le `true` final **conserve les clés**.
