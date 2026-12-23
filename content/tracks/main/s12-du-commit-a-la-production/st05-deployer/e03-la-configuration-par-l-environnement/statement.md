## Ticket FLO-1152 · La configuration par l'environnement

`Config::fromEnv(array $env)` lit la configuration au démarrage. Le code de départ lit `APP_ENV` et
`DATABASE_URL`. Complète-le pour que toutes les règles soient appliquées, et **toutes les erreurs rapportées en
une fois** : une `ConfigError` (dans `support`) dont `errors()` renvoie les messages dans l'ordre du tableau.

| Variable | Règle | Message d'erreur |
|---|---|---|
| `APP_ENV` | obligatoire, `dev`, `test` ou `prod` | `APP_ENV manquante`, `APP_ENV invalide : staging` |
| `DATABASE_URL` | obligatoire, commence par `mysql://` | `DATABASE_URL manquante`, `DATABASE_URL invalide` |
| `APP_SECRET` | obligatoire, au moins 32 caractères | `APP_SECRET manquante`, `APP_SECRET trop courte` |
| `HTTP_TIMEOUT` | facultative, entier de 1 à 60, défaut 10 | `HTTP_TIMEOUT invalide : abc` |
| `DEBUG` | facultative, `1`, `0`, `true` ou `false`, défaut faux | `DEBUG invalide : oui` |
| — | `DEBUG` vrai est interdit si `APP_ENV` vaut `prod` | `DEBUG interdit en production` |

Une variable vide compte comme absente. Les valeurs de `DATABASE_URL` et `APP_SECRET` n'apparaissent **jamais**
dans un message.

`describe()` renvoie un résumé sûr, une ligne par variable, dans l'ordre du tableau :

```text
APP_ENV=prod
DATABASE_URL=mysql://flotto:****@db:3306/flotto
APP_SECRET=****
HTTP_TIMEOUT=10
DEBUG=false
```

Le mot de passe de l'URL est remplacé par `****` (une URL sans mot de passe reste telle quelle).
