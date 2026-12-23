---
title: Jetons, OAuth2 et OIDC
level: 3
kind: conceptual
minutes: 8
summary: Un JWT est un ensemble de déclarations signé, qu'on vérifie entièrement avant d'y croire ; OAuth2 délègue un accès par un code échangé contre des jetons, protégé par PKCE ; OIDC y ajoute l'identité.
seeAlso: [securite.mots-de-passe]
---
## Le JWT

Trois parties en base64url séparées par des points : l'en-tête (`{"alg":"HS256","typ":"JWT"}`), les
**déclarations** (`sub`, `exp`, `iat`, `aud`…), la **signature** des deux premières. Le contenu est seulement
encodé, pas chiffré : n'importe qui peut le lire. La signature prouve qu'il n'a pas été modifié.

Vérifier un jeton, c'est **tout** vérifier, dans cet ordre :

1. la forme (trois parties, base64url valide, JSON valide) ;
2. l'algorithme **attendu par le serveur**, pas celui qu'annonce le jeton (refuser `none`) ;
3. la signature, comparée avec `hash_equals` ;
4. l'expiration `exp`, le début de validité `nbf`, l'audience `aud`, avec une petite tolérance d'horloge.

Un jeton ne se révoque pas : on lui donne une durée courte (minutes) et un **jeton de rafraîchissement** pour en
obtenir un nouveau.

## OAuth2 : le flux par code d'autorisation

OAuth2 permet à une application d'agir pour un utilisateur sans connaître son mot de passe.

1. L'application redirige l'utilisateur vers le serveur d'autorisation (`/authorize?client_id=…&redirect_uri=…
   &scope=…&state=…&code_challenge=…`).
2. L'utilisateur se connecte et consent.
3. Le serveur redirige vers `redirect_uri` avec un **code** à usage unique et le `state`.
4. L'application vérifie le `state` (protection CSRF) et échange le code contre des jetons, côté serveur.

**PKCE** protège l'échange : l'application tire un `code_verifier` aléatoire, envoie au départ son empreinte
`code_challenge = base64url(sha256(verifier))`, et ne révèle le `verifier` qu'à l'échange. Un code intercepté ne
sert à rien sans lui. Le serveur exige une `redirect_uri` **identique** à celle enregistrée, et un code utilisé une
seule fois, dans la minute.

## OIDC

OpenID Connect ajoute l'**identité** à OAuth2 : un `id_token` (un JWT) dit qui est l'utilisateur. Keycloak, Auth0
ou Google jouent le rôle du serveur d'autorisation et d'identité.
