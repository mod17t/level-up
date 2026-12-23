<?php

final class Trip
{
    public function __construct(
        public readonly int $id,
        public readonly int $vehicleId,
        public readonly ?int $driverId,
        public readonly int $km,
    ) {}
}

final class Vehicle
{
    public function __construct(public readonly int $id, public readonly string $plate) {}
}

final class Driver
{
    public function __construct(public readonly int $id, public readonly string $name) {}
}

interface TripRepository
{
    /** @return list<Trip> */
    public function forDay(string $day): array;
}

interface VehicleRepository
{
    public function find(int $id): ?Vehicle;

    /**
     * @param list<int> $ids
     * @return array<int, Vehicle>
     */
    public function findMany(array $ids): array;
}

interface DriverRepository
{
    public function find(int $id): ?Driver;

    /**
     * @param list<int> $ids
     * @return array<int, Driver>
     */
    public function findMany(array $ids): array;
}
