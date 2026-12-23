<?php

declare(strict_types=1);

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

    public function canTransitionTo(self $next): bool
    {
        // À écrire.
        throw new LogicException('À écrire');
    }

    public static function fromLegacy(string $code): self
    {
        // À écrire.
        throw new LogicException('À écrire');
    }
}
