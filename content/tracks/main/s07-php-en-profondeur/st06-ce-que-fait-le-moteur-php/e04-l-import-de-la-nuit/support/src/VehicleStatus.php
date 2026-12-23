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
        return match ($this) {
            self::Active => $next === self::InRepair || $next === self::Retired,
            self::InRepair => $next === self::Active || $next === self::Retired,
            self::Retired => false,
        };
    }

    public static function fromLegacy(string $code): self
    {
        return match (strtoupper(trim($code))) {
            'A' => self::Active,
            'R' => self::InRepair,
            'X' => self::Retired,
            default => throw new InvalidArgumentException("Code de statut inconnu : « $code »"),
        };
    }
}
