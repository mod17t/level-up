## Pourquoi c'est important

Presque tous les tickets touchent une base de données. Une requête SQL décrit **ce que tu veux**, pas comment
l'obtenir : c'est MySQL qui choisit comment parcourir les tables. Ton travail est de décrire exactement le bon
ensemble de lignes.

## La forme d'une requête

```sql
SELECT title, artist, duration      -- les colonnes, dans cet ordre
FROM songs                          -- la table
WHERE genre = 'jazz'                -- les lignes à garder
  AND duration >= 300
ORDER BY duration DESC, title       -- l'ordre
LIMIT 3;                            -- combien en garder
```

L'ordre d'écriture est fixe : `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`. MySQL, lui, **exécute** dans un
autre ordre : il lit la table (`FROM`), garde les lignes (`WHERE`), trie (`ORDER BY`), coupe (`LIMIT`), puis
renvoie les colonnes demandées.

## Filtrer avec `WHERE`

- Comparaisons : `=`, `<>` (différent), `<`, `<=`, `>`, `>=`. « Au moins 300 » s'écrit `>= 300`.
- Combiner : `AND` (les deux), `OR` (l'un ou l'autre). Mets des parenthèses dès que tu mélanges les deux.
- Plusieurs valeurs : `genre IN ('jazz', 'blues')`.
- Les chaînes et les dates s'écrivent entre apostrophes : `'2026-01-15'`.

## Trier et limiter

- `ORDER BY colonne` trie en ordre croissant ; `DESC` inverse. Chaque colonne a son propre sens :
  `ORDER BY duration DESC, title` trie par durée décroissante, puis par titre croissant.
- Sans `ORDER BY`, l'ordre des lignes **n'est pas garanti**, même s'il paraît stable.
- Un critère de départage final (un identifiant, une immatriculation) rend le résultat **déterministe** : deux
  exécutions donnent le même ordre.
- `LIMIT 5` garde les cinq premières lignes **après** le tri. Sur des dates, le tri croissant met les plus
  anciennes en premier.

## Le métier d'abord

Un mot du ticket peut cacher un filtre. « En service », « vendu », « en maintenance » sont des statuts précis dans
FlottO : avant d'écrire `WHERE`, vérifie à quelle valeur de colonne correspond chaque mot du ticket. La fiche
« Contexte métier » de l'étape le dit en deux minutes.
