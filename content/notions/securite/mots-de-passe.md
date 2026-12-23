---
title: Mots de passe et sessions
level: 3
kind: conceptual
minutes: 7
summary: Un mot de passe se stocke haché par un algorithme lent et salé, se vérifie en temps constant, et la session qui suit vit dans un cookie protégé, renouvelé à la connexion.
seeAlso: [securite.jetons-oauth2, securite.failles-web]
---
## Stocker un mot de passe

Jamais en clair, jamais chiffré (une clé peut fuir), jamais avec un hachage rapide (MD5, SHA-256) : une carte
graphique en teste des milliards par seconde. On utilise un hachage **lent** et **salé** : bcrypt ou Argon2id.

```php
$hash = password_hash($password, PASSWORD_DEFAULT);   // bcrypt aujourd'hui, sel aléatoire inclus
password_verify($password, $hash);                    // compare en temps constant
password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12]);
```

Le **sel** rend chaque hachage unique : deux utilisateurs avec le même mot de passe n'ont pas le même hachage, et
les tables précalculées ne servent à rien. Le **coût** règle la lenteur ; on l'augmente avec le temps, et
`password_needs_rehash` dit quand rehacher, au moment où l'on connaît le mot de passe : à la connexion.

Pièges : bcrypt ignore tout ce qui dépasse **72 octets** ; comparer deux hachages avec `==` peut être vrai pour
deux chaînes différentes (`'0e1' == '0e2'`) : `hash_equals` compare en temps constant et sans conversion.

## Ne rien laisser deviner

- Même message pour « compte inconnu » et « mauvais mot de passe ».
- Même **durée** : vérifier un hachage factice quand le compte n'existe pas, sinon la réponse rapide trahit les
  adresses inscrites.
- Limiter les essais par compte et par adresse IP (verrou temporaire, délai croissant).

## La session

Après la connexion, le serveur crée un **identifiant de session** aléatoire (128 bits au moins) et l'envoie dans
un cookie :

```
Set-Cookie: sid=…; Path=/; HttpOnly; Secure; SameSite=Lax
```

`HttpOnly` : invisible pour JavaScript (une XSS ne peut pas le lire). `Secure` : jamais en HTTP clair.
`SameSite=Lax` : pas envoyé par les requêtes POST venues d'un autre site. Le préfixe `__Host-` dans le nom
(`__Host-sid`) oblige le navigateur à refuser le cookie s'il n'a pas `Secure`, `Path=/` et aucun `Domain` : un
sous-domaine compromis ne peut alors ni le remplacer ni le poser pour toute l'organisation.

On **change l'identifiant à la connexion** (`session_regenerate_id(true)`) : sinon un attaquant qui a fait adopter
un identifiant connu à la victime (fixation de session) se retrouve connecté avec elle. Une session expire après une
inactivité (30 min) et au bout d'une durée maximale, et la déconnexion la détruit côté serveur.
