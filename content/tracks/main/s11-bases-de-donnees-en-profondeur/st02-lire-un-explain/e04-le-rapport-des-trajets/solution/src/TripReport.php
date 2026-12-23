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
        $trips = $this->trips->forDay($day);

        $vehicleIds = array_values(array_unique(array_map(fn (Trip $t) => $t->vehicleId, $trips)));
        $driverIds = array_values(array_unique(array_filter(
            array_map(fn (Trip $t) => $t->driverId, $trips),
            fn (?int $id) => $id !== null,
        )));

        $vehicles = $vehicleIds === [] ? [] : $this->vehicles->findMany($vehicleIds);
        $drivers = $driverIds === [] ? [] : $this->drivers->findMany($driverIds);

        $lines = [];
        foreach ($trips as $trip) {
            $plate = ($vehicles[$trip->vehicleId] ?? null)?->plate ?? "véhicule #{$trip->vehicleId}";
            $name = $trip->driverId === null
                ? 'sans conducteur'
                : (($drivers[$trip->driverId] ?? null)?->name ?? "conducteur #{$trip->driverId}");
            $lines[] = "$plate · $name · {$trip->km} km";
        }
        return $lines;
    }
}
