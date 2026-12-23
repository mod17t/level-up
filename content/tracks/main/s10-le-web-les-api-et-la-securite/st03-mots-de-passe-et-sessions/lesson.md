## Le pont avec l'étape précédente

L'API a des routes propres et des erreurs lisibles. Il reste à savoir **qui** l'appelle. Pour les clients de
Scène, cela commence par un e-mail et un mot de passe, puis une session.

## Stocker un mot de passe

Une base finit toujours par fuir un jour : une sauvegarde mal rangée, une injection SQL, un portable volé. Ce qui
compte, c'est ce que l'attaquant peut en tirer.

- **En clair** : tout, tout de suite, et les mêmes mots de passe servent ailleurs.
- **MD5 ou SHA-256** : un hachage rapide. Une carte graphique en teste des milliards par seconde ; les mots de
  passe courants tombent en minutes.
- **bcrypt ou Argon2id** : lents exprès (le **coût** se règle), et **salés** : un sel aléatoire, rangé dans le
  hachage, rend chaque hachage unique.

```php
$hash = password_hash($password, PASSWORD_DEFAULT);   // "$2y$12$<sel><hachage>", 60 caractères
password_verify($password, $hash);                    // comparaison en temps constant
password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12]);
```

Le coût augmente avec les années. On ne peut pas rehacher sans le mot de passe : on le fait **à la connexion
réussie**, quand on l'a sous la main. C'est aussi ainsi qu'on migre de vieux hachages MD5 : on les vérifie une
dernière fois avec l'ancienne méthode, et on les remplace aussitôt.

Deux pièges : bcrypt ne lit que les **72 premiers octets** ; et deux empreintes ne se comparent jamais avec `==`,
qui convertit `"0e462…"` en nombre (zéro) : `hash_equals` compare en temps constant, sans conversion.

## Ne rien laisser deviner

Une page de connexion qui répond « compte inconnu » donne la liste des clients à qui l'essaie. Même message,
mais aussi **même travail** : si le compte n'existe pas, on vérifie quand même le mot de passe contre un hachage
factice, sinon la réponse plus rapide trahit l'absence du compte.

Et l'on **limite les essais** : après cinq échecs en quinze minutes sur un compte, on refuse sans même vérifier,
y compris le bon mot de passe. Un compte inexistant se limite de la même façon.

## La session

Après la connexion, le serveur range l'identité dans une session et donne au navigateur un identifiant aléatoire
(au moins 128 bits), dans un cookie :

```
Set-Cookie: sid=9f2c…; Path=/; HttpOnly; Secure; SameSite=Lax
```

`HttpOnly` cache le cookie à JavaScript, `Secure` l'interdit en HTTP clair, `SameSite=Lax` le retient sur les
requêtes POST venues d'un autre site. Un nom qui commence par `__Host-` (`__Host-sid`) ajoute une garantie : le
navigateur refuse le cookie s'il n'a pas `Secure`, `Path=/` et aucun attribut `Domain`. Un sous-domaine compromis
ne peut donc pas poser un cookie de ce nom à la place du tien.

- **Renouveler l'identifiant à la connexion.** Sinon, un attaquant qui a fait adopter un identifiant connu à la
  victime (un lien, un sous-domaine) se retrouve connecté avec elle : c'est la **fixation de session**. En PHP :
  `session_regenerate_id(true)`.
- **Expirer** : après une inactivité (30 min), et au bout d'une durée maximale (12 h) même en cas d'activité.
- **Détruire** à la déconnexion, côté serveur : effacer le cookie ne suffit pas.
