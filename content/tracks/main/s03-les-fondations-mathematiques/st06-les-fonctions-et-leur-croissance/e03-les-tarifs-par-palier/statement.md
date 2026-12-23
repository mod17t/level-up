## Ticket ARE-45

Arène vend des tournois aux entreprises, au nombre de joueurs, avec une grille par **paliers** (en centimes) :

| Joueurs | Prix |
|---|---|
| de 0 à 10 | 500 par joueur |
| de 11 à 50 | 5 000, plus 400 par joueur au-delà du 10ᵉ |
| plus de 50 | 21 000, plus 300 par joueur au-delà du 50ᵉ |

Écris la classe `Tarif` :

- **`prix(int $joueurs): int`** : le prix, en centimes, pour `$joueurs` joueurs.
- **`joueursMax(int $budget): int`** : le plus grand nombre de joueurs dont le prix ne dépasse pas `$budget`
  centimes.

Une valeur négative lève une `InvalidArgumentException`. Les budgets vont jusqu'à 10¹⁵ centimes, et la réponse
doit être immédiate.

### Exemple

```php
Tarif::prix(10);           // 5000
Tarif::prix(11);           // 5400
Tarif::prix(60);           // 24000
Tarif::joueursMax(8000);   // 17 : 17 joueurs coûtent 7 800, 18 en coûtent 8 200
```
