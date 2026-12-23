<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TripReportTest extends TestCase
{
    /** @var list<string> */
    public static array $calls = [];

    /**
     * @param list<Trip> $trips
     * @param array<int, string> $plates
     * @param array<int, string> $names
     */
    public static function report(array $trips, array $plates, array $names): TripReport
    {
        self::$calls = [];
        $tripRepo = new class ($trips) implements TripRepository {
            public function __construct(private array $trips) {}
            public function forDay(string $day): array { TripReportTest::$calls[] = "forDay"; return $this->trips; }
        };
        $vehicleRepo = new class ($plates) implements VehicleRepository {
            public function __construct(private array $plates) {}
            public function find(int $id): ?Vehicle
            {
                TripReportTest::$calls[] = "vehicles.find";
                return isset($this->plates[$id]) ? new Vehicle($id, $this->plates[$id]) : null;
            }
            public function findMany(array $ids): array
            {
                TripReportTest::$calls[] = 'vehicles.findMany(' . implode(',', $ids) . ')';
                $found = [];
                foreach ($ids as $id) {
                    if (isset($this->plates[$id])) { $found[$id] = new Vehicle($id, $this->plates[$id]); }
                }
                return $found;
            }
        };
        $driverRepo = new class ($names) implements DriverRepository {
            public function __construct(private array $names) {}
            public function find(int $id): ?Driver
            {
                TripReportTest::$calls[] = "drivers.find";
                return isset($this->names[$id]) ? new Driver($id, $this->names[$id]) : null;
            }
            public function findMany(array $ids): array
            {
                TripReportTest::$calls[] = 'drivers.findMany(' . implode(',', $ids) . ')';
                $found = [];
                foreach ($ids as $id) {
                    if (isset($this->names[$id])) { $found[$id] = new Driver($id, $this->names[$id]); }
                }
                return $found;
            }
        };
        return new TripReport($tripRepo, $vehicleRepo, $driverRepo);
    }

    #[TestDox('Trois trajets : les mêmes lignes')]
    public function test_lignes(): void
    {
        $report = self::report(
            [new Trip(1, 4, 7, 42), new Trip(2, 5, 8, 120), new Trip(3, 4, 7, 15)],
            [4 => 'AB-123-CD', 5 => 'EF-456-GH'],
            [7 => 'Camille Roux', 8 => 'Sacha Morel'],
        );
        $this->assertSame([
            'AB-123-CD · Camille Roux · 42 km',
            'EF-456-GH · Sacha Morel · 120 km',
            'AB-123-CD · Camille Roux · 15 km',
        ], $report->lines('2027-03-14'));
    }

    #[TestDox('600 trajets : au plus 3 appels')]
    public function test_nombre_d_appels(): void
    {
        $trips = [];
        for ($i = 1; $i <= 600; $i++) {
            $trips[] = new Trip($i, 100 + $i % 40, 200 + $i % 25, $i);
        }
        $plates = [];
        for ($v = 100; $v < 140; $v++) { $plates[$v] = "PL-$v"; }
        $names = [];
        for ($d = 200; $d < 225; $d++) { $names[$d] = "Conducteur $d"; }

        $lines = self::report($trips, $plates, $names)->lines('2027-03-15');
        $this->assertCount(600, $lines);
        $this->assertLessThanOrEqual(3, count(self::$calls), implode("\n", array_slice(self::$calls, 0, 5)));
    }
}
