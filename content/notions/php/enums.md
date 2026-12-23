---
title: Les enums
level: 2
kind: procedural
minutes: 5
summary: Un type qui n'accepte qu'une liste fermée de valeurs, avec ses propres méthodes, à la place des chaînes et constantes magiques.
seeAlso: [php.immuabilite]
---
## Le problème des chaînes magiques

`$vehicle->status = 'reparation';` : une faute de frappe (`'réparation'`) passe sans bruit et fausse les rapports.

## Un enum « adossé » à une valeur

```php
enum VehicleStatus: string
{
    case Active = 'active';
    case InRepair = 'repair';
    case Retired = 'retired';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'En service',
            self::InRepair => 'En réparation',
            self::Retired => 'Retiré',
        };
    }
}
```

- `VehicleStatus::from('repair')` renvoie le cas ; une valeur inconnue lève une `ValueError`.
- `VehicleStatus::tryFrom('???')` renvoie `null` au lieu de lever.
- `VehicleStatus::cases()` liste tous les cas ; `->value` donne la valeur stockée, `->name` le nom du cas.
- Un `match` sur `$this` sans `default` : si on ajoute un cas et qu'on oublie une branche, PHPStan le signale, et PHP
  lève une `UnhandledMatchError` à l'exécution.

## Quand l'utiliser

Pour une liste **fermée** et connue à l'écriture du code (statuts, types de carburant, canaux). Si la liste vient de
la base et change sans déploiement, c'est une table, pas un enum.
