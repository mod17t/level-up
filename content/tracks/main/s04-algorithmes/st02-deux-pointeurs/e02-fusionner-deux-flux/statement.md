## Ticket VIG-19

Fusionne les journaux des deux enregistreurs en un seul, trié par heure.

### Critères d'acceptation

- `Logs::merge(array $main, array $backup): array` reçoit deux journaux **déjà triés** par `at` (secondes depuis
  minuit).
- Elle renvoie tous les événements des deux journaux, triés par `at`. Aucun n'est perdu, aucun n'est ajouté.
- À heure égale, l'événement de l'enregistreur **principal** passe avant celui de secours.
- Deux journaux de 30 000 événements fusionnés en moins d'une seconde.

### Exemple

```php
Logs::merge(
    [['at' => 10, 'what' => 'motion'], ['at' => 40, 'what' => 'motion']],
    [['at' => 25, 'what' => 'signal-lost'], ['at' => 40, 'what' => 'signal-back']],
);
// at 10 (main), 25 (backup), 40 (main), 40 (backup)
```

Écris la fusion toi-même, sans fonction de tri : les journaux sont déjà triés, profites-en. Concaténer puis trier
passerait aussi les tests sur ces volumes, mais en O(n log n) et en dépendant de la stabilité du tri : c'est la
fusion en un seul passage, en O(n), que travaille cet exercice, et tu la retrouveras plus loin dans le parcours.
