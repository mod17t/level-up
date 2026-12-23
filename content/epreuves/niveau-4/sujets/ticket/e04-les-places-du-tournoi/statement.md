## Ticket ARE-1502 · Plus de joueurs que de places

> Le tournoi du samedi avait 16 places, et 18 joueurs se sont retrouvés inscrits. Les inscriptions sont ouvertes à
> midi pile, et les serveurs d'Arène traitent plusieurs inscriptions **au même moment** : deux d'entre eux lisent
> « 15 inscrits », ajoutent chacun leur joueur, et écrivent.

La table des tournois a une colonne `version`, et `Tournaments::save()` n'écrit que si la version n'a pas changé
depuis la lecture (sinon elle renvoie `false` sans rien écrire). Le code actuel de `Registrations::register` ignore
ce résultat et ne vérifie rien. Réécris-le :

- **`AlreadyRegistered`** si le joueur est déjà inscrit. Les noms se comparent sans tenir compte de la casse ni
  des espaces autour (`« Léa »`, `« léa »` et `« Léa  »` sont le même joueur) ; le nom est enregistré sans ses
  espaces autour.
- **`Full`** si le tournoi est complet.
- **`Registered`** si l'inscription a été enregistrée.
- Si l'écriture échoue parce qu'un autre serveur a écrit entre-temps, on recommence **depuis la lecture**, au
  plus **3 tentatives** en tout ; après 3 échecs, **`Conflict`** (l'écran proposera de réessayer).

Dans tous les cas, ni joueur en double, ni plus d'inscrits que de places. `Outcome` et `Tournaments` sont déjà
écrits : ne les modifie pas.
