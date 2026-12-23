## Exemple commenté : la base qui a fuité

Un extrait de la table `customers` de Scène, retrouvé sur un forum :

```
id | email          | password_hash
 1 | ada@exemple    | 5f4dcc3b5aa765d61d8327deb882cf99
 2 | lin@exemple    | 5f4dcc3b5aa765d61d8327deb882cf99
 3 | sam@exemple    | $2y$12$t3rluEaLeXSsIaM0Psu8husqZ4Nc6.ryWjy5IDzyNA7vSyRIXgdFm
```

Les comptes 1 et 2 datent de la première version (MD5) : même hachage, donc même mot de passe, et une simple
recherche en ligne donne `password`. Le compte 3 est en bcrypt, coût 12 : il faudrait des années de calcul pour un
mot de passe correct.

La correction :

```php
if (preg_match('/^[0-9a-f]{32}$/', $stored)) {                       // ancien MD5
    $ok = hash_equals($stored, md5($password));
} else {
    $ok = password_verify($password, $stored);
}
if ($ok && (strlen($stored) === 32 || password_needs_rehash($stored, PASSWORD_DEFAULT, ['cost' => 12]))) {
    $users->updateHash($id, password_hash($password, PASSWORD_DEFAULT, ['cost' => 12]));
}
```

Après bcrypt, Ada et Lin, au même mot de passe, auront deux hachages différents. Explique la démarche.
