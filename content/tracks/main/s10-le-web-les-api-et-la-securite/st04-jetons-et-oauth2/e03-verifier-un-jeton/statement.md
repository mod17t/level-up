## Ticket SCN-942 · Vérifier un jeton

La vérification des jetons de l'API (ci-contre) a accepté un jeton `"alg": "none"` sans signature. Réécris `Jwt`,
pour des jetons HS256 :

- `static sign(array $claims, string $key): string` : l'en-tête est `{"alg":"HS256","typ":"JWT"}`, les
  déclarations sont encodées par `json_encode($claims, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)`, chaque
  partie en base64url **sans** `=` final, et la signature est le HMAC-SHA256 brut (`hash_hmac(..., true)`) de
  `"<en-tête>.<déclarations>"`, en base64url ;
- `static verify(string $token, string $key, int $now, string $audience): array` : renvoie les déclarations
  (tableau associatif), ou lève `InvalidToken` (fournie) avec la **raison** du premier contrôle qui échoue, dans
  cet ordre :

| Contrôle | Raison |
|---|---|
| trois parties ; chacune non vide, faite uniquement de `A-Z a-z 0-9 - _` et décodable ; en-tête et déclarations sont des objets JSON | `format` |
| l'en-tête a `alg` exactement `HS256` ; s'il a `typ`, c'est `JWT` | `algorithme` |
| la signature recalculée est identique (comparée avec `hash_equals`) | `signature` |
| `exp` existe, est un entier, et `$now < exp + 30` | `expire` |
| si `nbf` existe : c'est un entier, et `$now >= nbf - 30` | `pas-encore-valide` |
| `aud` vaut `$audience`, ou est une liste qui le contient | `audience` |

Les 30 secondes sont la tolérance d'horloge. Un objet JSON vide `{}` est un objet ; une liste `[]` n'en est pas un.
