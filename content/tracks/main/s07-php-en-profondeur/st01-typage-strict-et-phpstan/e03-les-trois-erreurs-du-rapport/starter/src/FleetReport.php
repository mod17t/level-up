<?php

declare(strict_types=1);

final class FleetReport
{
    public static function driverName(Vehicle $v): string
    {
        return $v->driver->name;
    }

    public static function lastReading(Vehicle $v): ?int
    {
        $readings = $v->readings;

        return end($readings);
    }

    /** @param list<Vehicle> $vehicles */
    public static function findByPlate(array $vehicles, string $plate): ?Vehicle
    {
        $plates = array_map(fn (Vehicle $v) => $v->plate, $vehicles);
        $index = array_search($plate, $plates, true);

        return $vehicles[$index];
    }
}
