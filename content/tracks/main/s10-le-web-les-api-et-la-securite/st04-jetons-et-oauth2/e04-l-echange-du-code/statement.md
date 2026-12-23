## Ticket SCN-943 · L'échange du code

Le serveur d'identité de test de Scène doit appliquer OAuth2 avec PKCE. Écris `AuthorizationServer` :

- `__construct(Clock $clock, array $clients)` : `$clients` associe chaque `client_id` à sa `redirect_uri`
  enregistrée ;
- `static challenge(string $verifier): string` : `base64url(sha256($verifier))`, en octets bruts, sans `=` final ;
- `authorize(string $clientId, string $redirectUri, string $challenge, string $method, int $userId): string` :
  appelé quand l'utilisateur a consenti ; renvoie un code aléatoire ;
- `exchange(string $clientId, string $code, string $redirectUri, string $verifier): array` : renvoie
  `['user' => int, 'access_token' => string]`, un jeton aléatoire nouveau à chaque fois ;
- `tokenValid(string $token): bool` : le jeton a été émis et n'est pas révoqué.

Les refus lèvent `OAuthError` (fournie) avec le code d'erreur OAuth2 :

**À l'autorisation** : client inconnu → `invalid_client` ; `redirect_uri` différente, même d'un caractère, de
celle enregistrée → `invalid_request` ; méthode autre que `S256` → `invalid_request` ; challenge qui n'a pas
exactement 43 caractères de `A-Z a-z 0-9 - _` → `invalid_request`.

**À l'échange**, `invalid_grant` dans tous les cas suivants :

- code inconnu, ou délivré à un autre client ;
- code de 60 secondes ou plus ;
- `redirect_uri` différente de celle donnée à l'autorisation ;
- `verifier` qui n'a pas de 43 à 128 caractères de `A-Z a-z 0-9 - . _ ~`, ou dont le challenge ne correspond pas.

Un code ne sert **qu'une fois** : la première tentative d'échange le consomme, qu'elle réussisse ou non. Si un code
déjà échangé avec succès est présenté de nouveau, c'est `invalid_grant`, et le jeton émis lors du premier échange
est **révoqué**.
