```php
usort($rows, function (array $a, array $b): int {
    return $b['points'] <=> $a['points']
        ?: $b['diff'] <=> $a['diff']
        ?: $a['team'] <=> $b['team'];
});
return $rows;
```

Pour un ordre **décroissant**, on compare `$b` à `$a`. `<=>` renvoie 0 en cas d'égalité, et `?:` passe alors au
critère suivant. Le nom, lui, est trié dans l'ordre croissant : `$a` d'abord.

`sort($rows)` trierait les lignes sur leur contenu brut, sans tenir compte des critères. `usort` trie en place et
renvoie un booléen : il faut donc renvoyer `$rows` après l'appel, pas le résultat de `usort`.
