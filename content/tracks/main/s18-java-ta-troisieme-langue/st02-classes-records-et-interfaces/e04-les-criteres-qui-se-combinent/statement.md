## Ticket SIL-1624 · Les critères qui se combinent

Les commerciaux veulent filtrer les puces avec des règles du genre « au moins 3000 MHz et au plus 1500 mW,
ou PREMIUM ». Complète l'interface `Critere` (le record `Puce` et l'enum `Categorie` sont fournis) :

- trois fabriques **statiques** : `frequenceMin(mhz)` accepte les puces d'au moins `mhz` MHz,
  `consommationMax(mw)` celles d'au plus `mw` mW, `categorie(c)` celles de la catégorie `c` ;
- trois méthodes **par défaut** : `et(autre)` accepte une puce si les deux critères l'acceptent, `ou(autre)`
  si l'un au moins l'accepte, `non()` si ce critère la refuse. `et` et `ou` n'interrogent le second critère
  que si c'est nécessaire, comme `&&` et `||` ;
- `toutes(puces)`, par défaut aussi, renvoie les puces acceptées, dans l'ordre reçu.
