## Ticket SCN-953 · Le jeton anti-CSRF

Le formulaire de transfert de billet (`POST /tickets/{id}/transfer`) a été déclenché depuis un site piégé.
`CsrfGuard` (ci-contre) produit déjà un jeton lié à la session : `token(string $sessionId): string`, le HMAC-SHA256
de l'identifiant de session avec le secret du serveur. Complète
`allows(string $method, string $sessionId, ?string $token, ?string $origin): bool` :

- les méthodes `GET`, `HEAD` et `OPTIONS` ne modifient rien : elles sont toujours autorisées ;
- pour toute autre méthode :
  - si l'en-tête `Origin` est présent, il doit valoir exactement l'origine du site (donnée au constructeur) ;
    la valeur `null` (envoyée par certains contextes isolés) est refusée ;
  - le jeton doit être présent et identique à `token($sessionId)`, comparé en temps constant.

La méthode est comparée sans tenir compte de la casse.
