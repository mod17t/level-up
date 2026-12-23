## Le pont avec l'étape précédente

La session tient dans un cookie, pour un navigateur sur le même site. L'application mobile, les revendeurs et les
autres services de l'entreprise n'ont pas ce cookie : ils présentent un **jeton** à chaque requête,
`Authorization: Bearer <jeton>`.

## Le JWT

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjbGllbnQtNDIiLC4uLn0.i4hkMuAuzAnPGsQ_S154…
       en-tête                              déclarations                  signature
```

Trois parties en **base64url** (l'alphabet `A-Z a-z 0-9 - _`, sans `=` final). Les deux premières sont du JSON
lisible par n'importe qui : on n'y met rien de secret. La troisième, pour HS256, vaut
`base64url(hash_hmac('sha256', "<en-tête>.<déclarations>", $cle, true))`.

Les déclarations usuelles : `sub` (le sujet), `aud` (le destinataire prévu), `exp` (expiration), `nbf` (pas
avant), `iat` (émis à).

## Vérifier, dans l'ordre

1. **La forme** : trois parties, base64url valide, deux objets JSON.
2. **L'algorithme** : celui que **le serveur** attend. L'en-tête est écrit par l'émetteur… ou par l'attaquant.
   Une bibliothèque qui suit `"alg": "none"` accepte un jeton sans signature.
3. **La signature**, recalculée et comparée avec `hash_equals`.
4. **Les dates** : `exp` dépassée, `nbf` pas encore atteinte, avec une tolérance de quelques secondes pour les
   horloges décalées.
5. **L'audience** : un jeton émis pour un autre service n'est pas valable ici.

Un JWT ne se révoque pas : on lui donne une vie courte (minutes), et un **jeton de rafraîchissement** permet d'en
obtenir un nouveau.

## OAuth2 avec PKCE

L'application mobile ne voit jamais le mot de passe : elle délègue la connexion au serveur d'identité.

1. Elle tire un `code_verifier` aléatoire (43 à 128 caractères) et calcule
   `code_challenge = base64url(sha256(code_verifier))`.
2. Elle ouvre `/authorize?client_id=…&redirect_uri=…&state=…&code_challenge=…&code_challenge_method=S256`.
3. L'utilisateur se connecte et consent, sur le serveur d'identité.
4. Le serveur redirige vers `redirect_uri?code=…&state=…`.
5. L'application vérifie le `state` (contre la CSRF), puis envoie au point `/token` le `code` **et** le
   `code_verifier`.
6. Le serveur vérifie que `sha256(code_verifier)` redonne le `code_challenge`, que la `redirect_uri` est
   **exactement** celle du départ, que le code n'a jamais servi et qu'il est récent. Il renvoie les jetons.

La durée de vie d'un code doit être courte : la RFC 6749 recommande 10 minutes au plus.
Scène a choisi une minute, ce qui suffit à une redirection suivie d'un appel au point `/token`.

Un code réutilisé est le signe d'un vol : le serveur refuse, et révoque les jetons déjà émis pour ce code.
OIDC ajoute un `id_token`, un JWT qui dit **qui** s'est connecté.
