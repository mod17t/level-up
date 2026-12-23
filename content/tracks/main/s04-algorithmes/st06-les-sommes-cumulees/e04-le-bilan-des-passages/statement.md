## Ticket VIG-52

Une caméra compte, minute par minute, les entrées moins les sorties d'une zone : c'est le **bilan des
passages**, positif, négatif ou nul. Le responsable de site veut savoir combien de plages de minutes
consécutives ont un bilan d'exactement `$k` personnes. Écris `Passages::countRanges(array $net, int $k): int`.

### Critères d'acceptation

- `$net[$m]` : le bilan de la minute `$m`, entier entre -1 000 et 1 000.
- Renvoie le nombre de plages `[a, b]` (avec `a <= b`) dont la somme des bilans vaut exactement `$k`.
- Aucune minute : `0`.
- Jusqu'à 100 000 minutes, en une ou deux secondes.

### Exemple

```php
Passages::countRanges([2, -1, 1, 2], 2);  // 4 : [2], [2, -1, 1], [-1, 1, 2], [2] (la dernière minute)
Passages::countRanges([0, 0], 0);         // 3 : [0], [0], [0, 0]
```
