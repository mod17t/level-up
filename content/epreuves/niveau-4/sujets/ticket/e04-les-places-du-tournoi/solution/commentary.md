**Lire, vérifier, écrire sous condition** : le verrouillage optimiste ne bloque personne ; il détecte après coup
qu'un autre a écrit (la version a changé) et refuse l'écriture. La boucle recommence alors **depuis la lecture** :
les règles (doublon, places) se vérifient toujours sur l'état que l'on va remplacer, sinon un réessai pourrait
inscrire un joueur de trop.

**Le résultat de `save`** : l'ignorer, c'est exactement le bug du ticket ; deux serveurs lisent 15 inscrits et
écrivent tous les deux.

**Un nombre de tentatives borné** : sous une forte concurrence, réessayer sans fin peut ne jamais aboutir. Après
3 échecs, `Conflict` laisse l'utilisateur réessayer plus tard.

**Les noms** : `mb_strtolower` et non `strtolower`, qui laisse `É` en majuscule ; le nom est nettoyé une fois, au
début, et les noms déjà enregistrés sont comparés nettoyés aussi.

**En base de données**, la même idée s'écrit `UPDATE … SET players = ?, version = version + 1 WHERE id = ? AND
version = ?`, puis on regarde le nombre de lignes modifiées. L'autre solution, le verrouillage pessimiste
(`SELECT … FOR UPDATE` dans une transaction), fait attendre les autres serveurs au lieu de les faire réessayer.
