## Une expression bien formée

Les installateurs écrivent les conditions d'alerte de Vigie à la main : `(zone[2] && {nuit || week-end})`. Avant de
l'enregistrer, vérifie que les parenthèses `()`, crochets `[]` et accolades `{}` sont **bien formés** : chaque
ouvrant a son fermant du même type, et ils s'emboîtent correctement.

- `Brackets::isValid(string $expr): bool`.
- Les autres caractères sont ignorés.

```php
Brackets::isValid('(zone[2] && {nuit || week-end})'); // true
Brackets::isValid('(zone[2)]');                        // false : ] ferme ( 
Brackets::isValid('((nuit)');                          // false : une ( jamais fermée
```
