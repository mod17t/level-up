## Ticket SCN-913 · Le 304 qui économise

L'application mobile recharge le catalogue des spectacles (200 Ko) à chaque ouverture, même quand rien n'a
changé. `ConditionalGet` (ci-contre) calcule déjà l'empreinte du catalogue et la réponse 200. Complète
`respond(string $method, array $headers, string $body): array` :

- `$method` vaut `GET` ou `HEAD` ; `$headers` sont les en-têtes de la requête, noms en minuscules ;
- si `if-none-match` désigne la version actuelle, la réponse est `304`, avec les en-têtes `ETag` et
  `Cache-Control` et **sans corps** ;
- `if-none-match` contient soit `*` (n'importe quelle version), soit une ou plusieurs empreintes séparées par des
  virgules, avec des espaces possibles. Une empreinte préfixée par `W/` est faible : la comparaison se fait sans ce
  préfixe, des deux côtés ;
- sinon, la réponse est `200` (déjà écrite) ; pour `HEAD`, le corps est vide mais `Content-Length` reste celui
  du corps complet.
