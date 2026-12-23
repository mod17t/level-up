- Toutes les vérifications (forme de la version, doublon) passent avant la moindre opération sur le serveur.
- La version courante est notée **avant** la bascule : c'est elle qu'on retrouve si la sonde échoue.
- En échec : on rebascule d'abord, puis on supprime le dossier fautif ; aucune requête ne pointe vers un dossier
  supprimé.
- Le nettoyage n'arrive qu'après une sonde réussie, et ne touche que les plus anciens noms, triés.
- Le retour arrière cherche la position de la version courante dans la liste triée et prend la précédente.
