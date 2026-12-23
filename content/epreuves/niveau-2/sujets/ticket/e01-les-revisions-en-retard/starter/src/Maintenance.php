<?php

declare(strict_types=1);

final class Maintenance
{
    public const KM_INTERVAL = 15000;
    public const DAY_INTERVAL = 365;

    /** Étape 1 : kilomètres depuis la dernière révision. */
    public static function kmSinceService(array $vehicle): int
    {
        return 0;
    }

    /** Étape 2 : jours depuis la dernière révision, null si jamais révisé. */
    public static function daysSinceService(array $vehicle, string $today): ?int
    {
        return null;
    }

    /** Étape 3 : la révision est-elle due ? */
    public static function isDue(array $vehicle, string $today): bool
    {
        return false;
    }

    /**
     * Étape 4 : immatriculations des véhicules à réviser, triées.
     *
     * @param list<array> $vehicles
     * @return list<string>
     */
    public static function overdue(array $vehicles, string $today): array
    {
        return [];
    }
}
