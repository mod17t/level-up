## Ticket ARE-41 · Les inscriptions et la cagnotte

Tous les montants sont en **centimes** (entiers). Écris la classe `Cagnotte` :

- **`apresRemises(int $prix, array $remises): int`** : le prix d'une inscription après des remises successives,
  chacune en pourcentage entier entre 0 et 100, appliquées dans l'ordre. Le résultat est arrondi au **centime le
  plus proche**, une seule fois. Sans remise, le prix ne change pas.
- **`repartir(int $total, array $parts): array`** : partage la cagnotte `$total` selon des parts en pourcentages
  entiers (par exemple `[50, 30, 20]` pour les trois premières équipes). Chaque part est d'abord arrondie au
  centime **inférieur** ; les centimes qui restent vont tous à la **première** part. Le résultat a le même ordre
  que `$parts`, et la somme des montants est exactement `$total`.

Lèvent une `InvalidArgumentException` : un prix ou un total négatif, une remise hors de 0 à 100, une part
négative, ou des parts dont la somme n'est pas exactement 100.

### Exemple

```php
Cagnotte::apresRemises(2000, [20, 10]);       // 1440
Cagnotte::repartir(10000, [50, 30, 20]);      // [5000, 3000, 2000]
Cagnotte::repartir(1001, [50, 30, 20]);       // [501, 300, 200]
```
