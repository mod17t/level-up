## Ticket SCN-102 · Compléter le prix

La classe `Price` (ci-contre) sait déjà se créer et s'additionner. Complète les trois méthodes manquantes, sans
jamais laisser naître un prix invalide :

- `multiply(int $quantity): Price` : le prix de `$quantity` billets. Une quantité négative est refusée
  (`InvalidArgumentException`) ; zéro billet coûte zéro.
- `withDiscount(int $percent): Price` : le prix après une remise de `$percent` %, arrondi au centime le plus proche
  (`round`, une seule fois). Un pourcentage hors de 0 à 100 est refusé (`InvalidArgumentException`).
- `format(): string` : l'affichage en euros, avec une virgule, deux décimales, une espace pour les milliers et
  `€` à la fin : `1250` donne `12,50 €`, `100000` donne `1 000,00 €`.

Le prix d'origine ne doit jamais changer.
