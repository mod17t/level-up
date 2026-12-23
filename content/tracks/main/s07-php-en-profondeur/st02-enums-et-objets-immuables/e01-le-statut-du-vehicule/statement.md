## Exemple commenté : un statut qui connaît ses règles

```php
enum VehicleStatus: string
{
    case Active = 'active';
    case InRepair = 'repair';
    case Retired = 'retired';

    public function isAssignable(): bool
    {
        return match ($this) {
            self::Active => true,
            self::InRepair, self::Retired => false,
        };
    }
}

// À la lecture depuis la base :
$status = VehicleStatus::from($row['status']);

// Dans le contrôleur d'attribution :
if (!$status->isAssignable()) {
    throw new DomainException("Véhicule {$row['plate']} non attribuable : {$status->value}");
}
```

Explique les choix de ce code.
