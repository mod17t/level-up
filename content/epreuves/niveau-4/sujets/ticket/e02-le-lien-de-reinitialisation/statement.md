## Ticket FLO-1340 · Des liens de réinitialisation qu'on ne peut pas forger

> Le lien « mot de passe oublié » contient aujourd'hui l'identifiant du conducteur en clair : un conducteur curieux
> a changé le chiffre et réinitialisé le compte d'un collègue. Je veux des liens **signés**, **limités dans le
> temps** et **utilisables une seule fois**.

Écris la classe `ResetTokens` (le reste du fichier est déjà écrit).

**`issue(int $userId, int $now, string $nonce): string`** : le jeton du lien.

- `$now` est l'heure en secondes (horodatage Unix), `$nonce` une valeur aléatoire de 32 caractères hexadécimaux
  minuscules, tirée par l'appelant.
- Le jeton est `<userId>.<now>.<nonce>.<signature>`, où la signature est `hash_hmac('sha256', '<userId>.<now>.<nonce>', secret)`.
- Un identifiant inférieur à 1, une heure négative ou un nonce mal formé lèvent une `InvalidArgumentException`.

**`redeem(string $token, int $now): int`** : l'identifiant du conducteur, si le jeton est accepté. Sinon, une
`InvalidResetToken` avec le **premier** problème trouvé, dans cet ordre :

1. `Malformed` : le jeton n'a pas exactement la forme produite par `issue` (identifiant sans zéro en tête, heure
   en chiffres, nonce de 32 et signature de 64 caractères hexadécimaux minuscules) ;
2. `BadSignature` : la signature ne correspond pas au reste du jeton ;
3. `Expired` : plus de **30 minutes** (1 800 secondes) se sont écoulées depuis l'émission ;
4. `AlreadyUsed` : un jeton portant ce nonce a déjà été accepté.

Un jeton accepté ne peut plus servir. L'équipe sécurité relira le code : la comparaison des signatures ne doit pas
laisser deviner, par sa durée, la bonne signature.
