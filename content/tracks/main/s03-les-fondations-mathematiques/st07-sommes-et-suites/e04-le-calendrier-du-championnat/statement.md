## Ticket ARE-46 · Le calendrier en un coup d'œil

> En tant qu'organisateur, je veux voir **immédiatement** combien de matchs compte mon tournoi et combien
> coûteront les primes, pour réserver les terrains et prévoir le budget.

Écris la classe `Calendrier` :

- **`matchsChampionnat(int $equipes, bool $allerRetour): int`** : en championnat, chaque équipe rencontre une fois
  chacune des autres ; en aller-retour, deux fois (une fois à domicile, une fois à l'extérieur).
- **`matchsElimination(int $equipes): int`** : le nombre total de matchs d'un tableau à élimination directe,
  finale comprise, exemptions éventuelles du premier tour comprises (une exemption n'est pas un match).
- **`primesCumulees(int $premiere, int $hausse, int $victoires): int`** : une équipe touche une prime à chaque
  victoire. La prime de la première victoire vaut `$premiere` centimes, et chaque prime suivante vaut `$hausse`
  centimes de plus que la précédente. Renvoie le total des primes pour `$victoires` victoires.

Critères d'acceptation :

- un nombre d'équipes ou de victoires négatif lève une `InvalidArgumentException` ;
- un tournoi d'une seule équipe, ou sans équipe, n'a aucun match ;
- les nombres d'équipes et de victoires vont jusqu'à **deux milliards**, et la réponse s'affiche sans attendre.

### Exemple

```php
Calendrier::matchsChampionnat(20, false);   // 190
Calendrier::matchsChampionnat(20, true);    // 380
Calendrier::matchsElimination(64);          // 63
Calendrier::primesCumulees(500, 300, 4);    // 3800 : 500 + 800 + 1100 + 1400
```
