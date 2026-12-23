**Reproduire d'abord** : avec les valeurs du rapport, `upcoming` renvoie quatre fois `2026-12-31`, et la date passée
en paramètre vaut ensuite `2026-12-31` elle aussi. Une seule révision (le test existant) ne montre rien.

**La cause** : un `DateTime` est un **objet mutable**, et `$date = $start` ne copie pas l'objet : les deux variables
désignent le même. `modify()` change donc la date de l'appelant, et le tableau contient quatre fois le **même** objet,
formaté à la fin, quand il vaut sa dernière valeur. Le compteur du week-end, qui s'appuie sur `upcoming`, se trompe
pour la même raison.

**Le correctif** : travailler sur une copie immuable (`DateTimeImmutable::createFromMutable`), dont `modify()`
renvoie une **nouvelle** date, et formater chaque date au moment où on la calcule. `clone $start` corrigerait la date
de l'appelant, mais pas les quatre références au même objet.

**Le reste** : les signatures ne changent pas (la fiche passe toujours un `DateTime`), et les appels répétés
donnent le même planning.
