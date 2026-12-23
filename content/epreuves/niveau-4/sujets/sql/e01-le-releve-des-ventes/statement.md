## Ticket SCN-2210 · Le relevé des ventes met une minute

> Chaque matin, la responsable de la billetterie ouvre le relevé des ventes de la veille. Les jours calmes, il
> s'affiche tout de suite. Le lendemain de la soirée d'ouverture du festival, il a mis plus d'une minute, et la
> base a ralenti pour tout le monde pendant ce temps.

`SalesReport::lines` produit une ligne par commande du jour. Son résultat est juste ; c'est sa façon de charger
les données qui pose problème. Réécris-la pour que le nombre d'appels aux dépôts **ne dépende plus du nombre de
commandes** : **au plus 4 appels**, quelle que soit la journée.

Contraintes :

- **Les lignes restent exactement les mêmes**, dans le même ordre, avec les mêmes cas particuliers (commande
  annulée sans billet, invité, client ou spectacle disparu).
- Respecte le contrat des dépôts décrit dans `Box.php` (fourni, non modifiable) : les méthodes qui reçoivent
  plusieurs identifiants attendent une **liste d'identifiants distincts**.
- **Pas d'appel inutile** : rien avec une liste vide, rien pour une commande qui ne sera pas affichée.
