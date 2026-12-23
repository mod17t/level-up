## Pourquoi c'est important

Une base bien conçue range chaque information **une seule fois** : le nom d'un artiste est dans la table
`artists`, et un album ne garde que l'identifiant de son artiste. Pour afficher les deux ensemble, on **joint** les
tables. C'est le geste SQL le plus courant après `SELECT`.

## La jointure interne

```sql
SELECT al.title, ar.name
FROM albums AS al
INNER JOIN artists AS ar ON ar.id = al.artist_id
WHERE al.year >= 2000
ORDER BY ar.name, al.title;
```

- `ON` dit **comment** relier une ligne d'`albums` à une ligne d'`artists` : par la clé.
- Les **alias** (`al`, `ar`) raccourcissent l'écriture et lèvent les ambiguïtés : `id` existe dans les deux
  tables, `ar.id` dit laquelle.
- L'ordre des clauses reste : `SELECT`, `FROM`, `JOIN … ON`, `WHERE`, `ORDER BY`, `LIMIT`.

## Ce que la jointure interne fait disparaître

`INNER JOIN` ne garde que les couples qui se trouvent **des deux côtés** :

- un album dont `artist_id` est `NULL` disparaît (`NULL = ar.id` est inconnu) ;
- un artiste sans album disparaît aussi.

C'est parfois exactement ce qu'on veut, parfois un bug. Le ticket le dit (« même sans… » est le signal d'une
jointure **externe**, à l'étape suivante).

## Une ligne par couple

Si une artiste a trois albums, elle apparaît trois fois : une ligne par album. Ce n'est pas un doublon, c'est le
résultat attendu d'une relation « un à plusieurs ».

## Les erreurs fréquentes

- Oublier `ON` : MySQL produirait toutes les combinaisons possibles (produit cartésien).
- Comparer les mauvaises colonnes : `ar.id = al.id` relie des identifiants qui n'ont rien à voir.
- Mettre une condition sur la table jointe dans `WHERE` sans réfléchir à ce qu'elle élimine.
