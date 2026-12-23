## Pourquoi c'est important

Un développeur passe plus de temps à **lire** du code qu'à en écrire. Avant de modifier une fonction, il faut
savoir ce qu'elle fait vraiment, pas ce que son nom promet. La technique de base est simple et sans outil : le
**traçage**.

## Tracer à la main

On fait un tableau : une colonne par variable, une ligne par tour de boucle.

```php
$temps = [12, 15, 9, 15];
$hot = 0;
foreach ($temps as $t) {
    if ($t > $hot) { $hot = $t; }
}
```

| tour | `$t` | `$t > $hot` ? | `$hot` après |
|---|---|---|---|
| début | | | 0 |
| 1 | 12 | oui | 12 |
| 2 | 15 | oui | 15 |
| 3 | 9 | non | 15 |
| 4 | 15 | non (égal) | 15 |

N'écris jamais « ça doit faire… » : écris la valeur, tour par tour. C'est lent au début, puis très rapide.

## Les cas limites qui cassent le code

Une fois le cas normal compris, teste mentalement :

- la liste **vide** ;
- un seul élément ;
- des valeurs toutes **égales**, ou toutes à **zéro**, ou **négatives** ;
- l'élément intéressant **en premier** ou **en dernier**.

Une valeur de départ arbitraire (`0`, `''`) est souvent suspecte : que se passe-t-il si aucune donnée ne la
dépasse ?

## Trier avec `usort`

```php
usort($cities, fn (array $a, array $b): int => $a['name'] <=> $b['name']);
```

- La fonction de comparaison renvoie un entier : négatif si `$a` vient avant, positif si après, 0 si égalité.
- `<=>` (« vaisseau spatial ») fait exactement ça. `$a <=> $b` trie en ordre **croissant** ; inverser les
  opérandes, `$b <=> $a`, trie en ordre **décroissant**.
- Pour départager : `critère1 ?: critère2`. Si le premier vaut 0 (égalité), `?:` passe au second.
- `usort` trie **sur place** et renumérote les clés.
