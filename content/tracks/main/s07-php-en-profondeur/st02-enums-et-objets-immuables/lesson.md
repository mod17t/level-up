## Le pont avec l'étape précédente

PHPStan te force à traiter chaque cas possible d'un type. Encore faut-il que les cas soient **connus**. Avec
`string $status`, il y en a une infinité, dont `'réparation'` avec un accent qui ne correspond à rien.

## Les enums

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

- `VehicleStatus::from('repair')` : le cas correspondant, ou une `ValueError`.
- `VehicleStatus::tryFrom($valeur)` : le cas, ou `null`.
- `$status->value` : `'repair'`, ce qu'on stocke en base. `$status->name` : `'InRepair'`.
- Les cas se comparent avec `===` : `$status === VehicleStatus::Retired`.

Les règles **qui dépendent du cas** (un libellé, une couleur, les transitions autorisées) vont dans l'enum. Plus de
`switch` sur des chaînes éparpillé dans le code.

## Les objets immuables

Un relevé de compteur, un prix, une période : ce sont des **valeurs**. Une valeur ne change pas ; on en crée une
autre.

```php
final readonly class Period
{
    public function __construct(public DateTimeImmutable $start, public DateTimeImmutable $end)
    {
        if ($end < $start) {
            throw new InvalidArgumentException('Fin avant le début');
        }
    }

    public function extendedTo(DateTimeImmutable $end): self
    {
        return new self($this->start, $end);   // l'original ne bouge pas
    }
}
```

Le constructeur vérifie les règles une fois pour toutes, et comme rien ne peut changer ensuite, elles restent
vraies. Un objet immuable peut être partagé sans crainte : personne ne le modifiera dans ton dos.

## Le piège

`readonly` empêche de **réaffecter** la propriété. Si elle contient un objet modifiable (`DateTime`, un tableau
d'objets modifiables), cet objet peut encore changer. On n'y range que des valeurs elles-mêmes immuables :
`DateTimeImmutable`, des entiers, des chaînes, d'autres objets `readonly`.
