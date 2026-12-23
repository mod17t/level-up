## Ticket SCN-912 · Lire une requête

La passerelle maison de Scène lit les requêtes HTTP/1.1 brutes avec `RequestParser` (ci-contre). Elle accepte
tout, et un audit a montré qu'un proxy placé devant elle ne découpait pas toujours les requêtes au même endroit.
Réécris `parse(string $raw): array` pour qu'elle soit **stricte**. Elle renvoie :

```php
['method' => 'GET', 'path' => '/events/42', 'query' => ['lang' => 'fr'], 'version' => 'HTTP/1.1',
 'headers' => ['host' => 'api.scene.example'], 'body' => '']
```

et lève `BadRequest` (fournie, une `RuntimeException`) dans tous les cas ambigus ou mal formés.

- **La tête** s'arrête à la première ligne vide (`\r\n\r\n`). Pas de ligne vide : `BadRequest`.
- **La ligne de requête** : trois parties séparées par un seul espace. La méthode en lettres majuscules, la cible
  commençant par `/`, la version `HTTP/1.1` ou `HTTP/1.0`.
- **La cible** : `path` est la partie avant `?`. `query` découpe la partie après `?` sur `&` (morceaux vides
  ignorés), puis chaque morceau sur le premier `=` ; clé et valeur sont décodées avec `urldecode` ; sans `=`, la
  valeur est `''` ; une clé répétée garde la dernière valeur. Pas de `?` : `query` vaut `[]`.
- **Les en-têtes** : `Nom: valeur`. Le nom n'est fait que de lettres, chiffres et `!#$%&'*+-.^_\`|~` (donc aucun
  espace avant les deux-points) ; il est rangé en minuscules. La valeur est débarrassée des espaces et tabulations
  autour. Une ligne sans deux-points : `BadRequest`. Un en-tête répété voit ses valeurs jointes par `", "`, sauf :
  - `content-length` répété : accepté seulement si toutes les valeurs sont identiques (gardée une fois) ;
  - `host` répété : `BadRequest`.
- En `HTTP/1.1`, `host` est obligatoire.
- `transfer-encoding` n'est pas pris en charge : `BadRequest`.
- **Le corps** : sans `content-length`, il est vide. Sinon, la valeur ne contient que des chiffres, et le corps est
  fait des `content-length` **octets** qui suivent la ligne vide. Moins d'octets disponibles : `BadRequest`. Les
  octets au-delà appartiennent à la requête suivante et ne font pas partie du corps.
