## Ticket ARE-44 · Couvrir les frais

Un tournoi a des **frais fixes** (location, trophées) et un **coût par joueur** (repas, arbitrage). Chaque joueur
paie un **prix** d'inscription. Tous les montants sont en centimes, entiers et positifs ou nuls ; un montant
négatif lève une `InvalidArgumentException` (c'est déjà écrit).

Complète `Rentabilite` :

- **`seuil(int $fraisFixes, int $prix, int $cout): ?int`** : le plus petit nombre de joueurs `n` (n ≥ 0) pour
  lequel les inscriptions couvrent toutes les dépenses : `prix × n ≥ fraisFixes + cout × n`. Si aucun nombre de
  joueurs n'y parvient : `null`.
- **`prixMinimal(int $fraisFixes, int $cout, int $joueurs): int`** : le plus petit prix d'inscription, en
  centimes entiers, qui couvre toutes les dépenses avec exactement `$joueurs` joueurs. Moins d'un joueur lève une
  `InvalidArgumentException`.

Les frais fixes vont jusqu'à 10¹⁷ centimes : la réponse doit rester exacte, et immédiate.

### Exemple

```php
Rentabilite::seuil(40000, 1500, 700);       // 50
Rentabilite::seuil(41000, 1500, 700);       // 52
Rentabilite::seuil(20000, 1000, 1200);      // null : chaque joueur coûte plus qu'il ne rapporte
Rentabilite::prixMinimal(41000, 700, 50);   // 1520
```
