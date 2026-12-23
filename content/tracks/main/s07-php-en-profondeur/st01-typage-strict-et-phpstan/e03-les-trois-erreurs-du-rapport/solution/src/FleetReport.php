<?php

declare(strict_types=1);

final class FleetReport
{
    public static function driverName(Vehicle $v): string
    {
        return $v->driver?->name ?? 'non attribué';
    }

    public static function lastReading(Vehicle $v): ?int
    {
        if ($v->readings === []) {
            return null;
        }
        return $v->readings[array_key_last($v->readings)];
    }

    /** @param list<Vehicle> $vehicles */
    public static function findByPlate(array $vehicles, string $plate): ?Vehicle
    {
        foreach ($vehicles as $vehicle) {
            if ($vehicle->plate === $plate) {
                return $vehicle;
            }
        }
        return null;
    }
}
