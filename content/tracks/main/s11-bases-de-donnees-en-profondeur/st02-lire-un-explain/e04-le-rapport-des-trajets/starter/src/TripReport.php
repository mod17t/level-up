<?php

final class TripReport
{
    public function __construct(
        private TripRepository $trips,
        private VehicleRepository $vehicles,
        private DriverRepository $drivers,
    ) {}

    /** @return list<string> */
    public function lines(string $day): array
    {
        $lines = [];
        foreach ($this->trips->forDay($day) as $trip) {
            $vehicle = $this->vehicles->find($trip->vehicleId);
            $plate = $vehicle?->plate ?? "véhicule #{$trip->vehicleId}";

            if ($trip->driverId === null) {
                $name = 'sans conducteur';
            } else {
                $driver = $this->drivers->find($trip->driverId);
                $name = $driver?->name ?? "conducteur #{$trip->driverId}";
            }

            $lines[] = "$plate · $name · {$trip->km} km";
        }
        return $lines;
    }
}
