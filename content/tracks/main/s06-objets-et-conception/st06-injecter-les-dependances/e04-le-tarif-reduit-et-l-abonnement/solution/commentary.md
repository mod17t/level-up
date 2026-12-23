`TicketPricing` ne contient **aucune règle de prix** : il reçoit une table `catégorie → PricingRule` et un
`FeeCalculator`. Toute la saison s'y retrouve :

- **Invariants** : le constructeur refuse une table qui rendrait l'objet inutilisable.
- **Interfaces** : `quote` appelle `apply` sans savoir quelle règle il tient.
- **Composition** : l'abonnement n'est pas une nouvelle classe, c'est `Capped(PercentDiscount(20), 500)`.
- **Ouvert-fermé** : une catégorie « étudiant » s'ajoute dans `standard()`, sans toucher à `quote`.
- **Injection** : `standard()` est le seul endroit qui câble les vraies règles ; un test peut passer les siennes.
- **Exceptions** : l'erreur de canal inconnu vient de `FeeCalculator` et remonte telle quelle, puisque
  `TicketPricing` ne saurait pas mieux la traiter.

La vérification de la quantité passe avant tout calcul : une commande de 0 billet n'a pas de sens, quel que soit le
reste.
