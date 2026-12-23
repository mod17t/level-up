- **Fixation** : `login` crée une session neuve, avec un nouvel identifiant aléatoire, y recopie les données, et
  supprime l'ancienne. L'identifiant qu'un attaquant aurait fait adopter ne mène plus à rien.
- **Deux échéances** : l'inactivité se compte depuis `seen`, mis à jour à chaque accès réussi ; la durée maximale
  depuis `created`, que l'activité ne repousse pas. La connexion repart de zéro sur les deux.
- **Tout passe par `find`** : un seul endroit vérifie l'expiration, supprime la session périmée et note
  l'activité. `put` et `login` en profitent sans code de plus.
- **Déconnexion** : supprimer côté serveur. Effacer le cookie seul laisserait la session valide pour qui en a copié
  l'identifiant.

En PHP natif, ces règles s'écrivent avec `session_regenerate_id(true)`, `session.gc_maxlifetime`, un horodatage de
création rangé dans `$_SESSION`, et `session_destroy()`.
