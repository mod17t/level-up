## Ticket SCN-932 · La connexion

Réécris la connexion des clients de Scène, `Authenticator`, en tenant compte de chaque point de l'audit :

- `__construct(UserRepository $users, Hasher $hasher, Clock $clock)` ;
- `login(string $email, string $password): ?int` : l'identifiant du client si la connexion réussit, `null`
  sinon, sans jamais dire pourquoi.

Fournis : `UserRepository` (`findByEmail(string): ?array` qui renvoie `['id', 'email', 'hash']` ou `null`,
`updateHash(int $id, string $hash): void`), `Hasher` (`hash`, `verify`, `needsRehash`) et sa version bcrypt
`BcryptHasher`, `Clock` (`now(): int`, en secondes).

Les règles :

1. L'adresse est nettoyée avant tout : espaces autour retirés, minuscules.
2. Un hachage de 32 caractères hexadécimaux en minuscules est un ancien **MD5** du mot de passe : il se vérifie
   avec `hash_equals` contre `md5($password)`. Tout autre hachage se vérifie avec le `Hasher`.
3. Après une connexion réussie, si le hachage est un ancien MD5, ou si le `Hasher` dit qu'il faut le refaire, le
   nouveau hachage (`$hasher->hash($password)`) est enregistré avec `updateHash`.
4. Si le compte n'existe pas, on appelle quand même `$hasher->verify` (avec le mot de passe reçu et un hachage
   factice de ton choix), pour que la réponse prenne le même temps.
5. **Limite d'essais**, par adresse nettoyée, que le compte existe ou non : quand une adresse a déjà 5 échecs
   datant de moins de 900 secondes, la tentative est refusée **sans rien vérifier** (pas d'appel au `Hasher`),
   même avec le bon mot de passe. Une tentative refusée ainsi ne compte pas comme un échec de plus. Une connexion
   réussie efface les échecs de l'adresse.
