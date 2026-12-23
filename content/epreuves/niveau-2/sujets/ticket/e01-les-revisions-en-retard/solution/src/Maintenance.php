<?php

declare(strict_types=1);

final class Maintenance
{
    public const KM_INTERVAL = 15000;
    public const DAY_INTERVAL = 365;

    /** Étape 1 : kilomètres depuis la dernière révision. */
    public static function kmSinceService(array $vehicle): int
    {
        return $vehicle['km'] - $vehicle['lastServiceKm'];
    }

    /** Étape 2 : jours depuis la dernière révision, null si jamais révisé. */
    public static function daysSinceService(array $vehicle, string $today): ?int
    {
        if ($vehicle['lastServiceDate'] === null) {
            return null;
        }
        $last = new DateTimeImmutable($vehicle['lastServiceDate']);
        $now = new DateTimeImmutable($today);
        return (int) $last->diff($now)->format('%r%a');
    }

    /** Étape 3 : la révision est-elle due ? */
    public static function isDue(array $vehicle, string $today): bool
    {
        $days = self::daysSinceService($vehicle, $today);
        return $days === null
            || $days >= self::DAY_INTERVAL
            || self::kmSinceService($vehicle) >= self::KM_INTERVAL;
    }

    /**
     * Étape 4 : immatriculations des véhicules à réviser, triées.
     *
     * @param list<array> $vehicles
     * @return list<string>
     */
    public static function overdue(array $vehicles, string $today): array
    {
        $plates = [];
        foreach ($vehicles as $vehicle) {
            if (self::isDue($vehicle, $today)) {
                $plates[] = $vehicle['plate'];
            }
        }
        sort($plates);
        return $plates;
    }
}
