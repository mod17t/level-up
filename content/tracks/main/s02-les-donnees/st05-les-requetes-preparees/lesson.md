## Pourquoi c'est important

Tout ce qui vient du navigateur (un champ de recherche, un paramètre d'URL, un cookie) peut être écrit par
n'importe qui. Collée dans une requête SQL, une saisie peut **devenir du code** : c'est l'injection SQL, l'une des
failles les plus exploitées depuis vingt ans. La protection est simple, à condition de l'appliquer partout.

## PDO en trois gestes

```php
$db = new PDO('mysql:host=db;dbname=music', $user, $password, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

$stmt = $db->prepare('SELECT title FROM songs WHERE artist_id = :artist AND year >= :year ORDER BY title');
$stmt->execute(['artist' => $artistId, 'year' => 2000]);
$titles = $stmt->fetchAll(PDO::FETCH_COLUMN);   // ['Blue', 'Clair'] : la première colonne, en liste
```

- `prepare` envoie la requête avec des **emplacements** (`:artist`, ou `?`).
- `execute` envoie les **valeurs**, séparément : elles ne peuvent pas changer la requête.
- `fetchAll(PDO::FETCH_ASSOC)` renvoie des lignes en tableaux associatifs ; `FETCH_COLUMN`, une seule colonne.
- `ERRMODE_EXCEPTION` transforme les erreurs SQL en exceptions : aucune erreur ne passe inaperçue.

## Ce que fait une injection

```php
$sql = "SELECT title FROM songs WHERE title = '" . $search . "'";
// $search = "x' OR '1'='1"  →  WHERE title = 'x' OR '1'='1'   : toutes les chansons
```

L'apostrophe ferme la chaîne, la suite devient du SQL. `-- ` (deux tirets et une espace) commente la fin de la
ligne, ce qui permet de neutraliser les conditions qui suivent.

## Les limites des paramètres

- Un paramètre remplace une **valeur**. Un nom de colonne, un sens de tri (`ASC`, `DESC`) ne peuvent pas être des
  paramètres : on les choisit dans une **liste blanche** (`match ($sort) { 'title' => 'title', default => 'id' }`).
- Dans `LIKE`, les caractères `%` (n'importe quelle suite) et `_` (un caractère) restent des **jokers**, même
  dans une valeur passée en paramètre. Pour les chercher tels quels, échappe-les avec un caractère déclaré :

```php
$pattern = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search) . '%';
$stmt = $db->prepare("SELECT title FROM songs WHERE title LIKE :p ESCAPE '!'");
$stmt->execute(['p' => $pattern]);
```

On échappe d'abord le caractère d'échappement lui-même (`!` devient `!!`), sinon une saisie contenant `!` se
comporterait de façon imprévue.

## Les fausses bonnes idées

`addslashes`, retirer les apostrophes, vérifier « à la main » : chacune oublie un cas. La requête préparée ne
colmate pas, elle **supprime** le problème.
