<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TripReportBatchTest extends TestCase
{
    /** @var list<array{string, list<int>|null}> */
    public static array $log = [];

    /**
     * @param list<Trip> $trips
     * @param array<int, string> $plates
     * @param array<int, string> $names
     */
    private static function build(array $trips, array $plates, array $names): TripReport
    {
        self::$log = [];
        $tripRepo = new class ($trips) implements TripRepository {
            public function __construct(private array $trips) {}
            public function forDay(string $day): array { TripReportBatchTest::$log[] = ['forDay', null]; return $this->trips; }
        };
        $vehicleRepo = new class ($plates) implements VehicleRepository {
            public function __construct(private array $plates) {}
            public function find(int $id): ?Vehicle
            {
                TripReportBatchTest::$log[] = ['vehicles.find', [$id]];
                return isset($this->plates[$id]) ? new Vehicle($id, $this->plates[$id]) : null;
            }
            public function findMany(array $ids): array
            {
                TripReportBatchTest::$log[] = ['vehicles.findMany', $ids];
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
                TripReportBatchTest::$log[] = ['drivers.find', [$id]];
                return isset($this->names[$id]) ? new Driver($id, $this->names[$id]) : null;
            }
            public function findMany(array $ids): array
            {
                TripReportBatchTest::$log[] = ['drivers.findMany', $ids];
                $found = [];
                foreach ($ids as $id) {
                    if (isset($this->names[$id])) { $found[$id] = new Driver($id, $this->names[$id]); }
                }
                return $found;
            }
        };
        return new TripReport($tripRepo, $vehicleRepo, $driverRepo);
    }

    #[TestDox('Une journée sans trajet : un seul appel')]
    public function test_journee_vide(): void
    {
        $this->assertSame([], self::build([], [], [])->lines('2027-12-25'));
        $this->assertSame([['forDay', null]], self::$log);
    }

    #[TestDox('Chaque identifiant demandé une fois, en liste')]
    public function test_identifiants(): void
    {
        $trips = [new Trip(1, 4, 7, 1), new Trip(2, 5, 7, 2), new Trip(3, 4, 8, 3), new Trip(4, 5, 8, 4), new Trip(5, 4, 7, 5)];
        self::build($trips, [4 => 'A', 5 => 'B'], [7 => 'X', 8 => 'Y'])->lines('2027-03-14');
        $problems = [];
        foreach (self::$log as [$name, $ids]) {
            if ($ids === null) { continue; }
            if (!str_ends_with($name, 'findMany')) { $problems[] = "appel unitaire $name"; continue; }
            if (!array_is_list($ids)) { $problems[] = "$name : clés non renumérotées"; }
            if (count($ids) !== count(array_unique($ids))) { $problems[] = "$name : doublons"; }
            $sorted = $ids; sort($sorted);
            $expected = $name === 'vehicles.findMany' ? [4, 5] : [7, 8];
            if ($sorted !== $expected) { $problems[] = "$name : " . implode(',', $ids); }
        }
        $this->assertSame([], $problems);
        $this->assertCount(3, self::$log);
    }

    #[TestDox('Sans conducteur, véhicule ou conducteur introuvable')]
    public function test_cas_limites(): void
    {
        $trips = [new Trip(1, 4, null, 10), new Trip(2, 9, 7, 20), new Trip(3, 4, 99, 30)];
        $lines = self::build($trips, [4 => 'AB-123-CD'], [7 => 'Camille Roux'])->lines('2027-03-14');
        $this->assertSame([
            'AB-123-CD · sans conducteur · 10 km',
            'véhicule #9 · Camille Roux · 20 km',
            'AB-123-CD · conducteur #99 · 30 km',
        ], $lines);
    }

    #[TestDox('Aucun conducteur affecté : pas d\'appel groupé vide')]
    public function test_aucun_conducteur(): void
    {
        $trips = [new Trip(1, 4, null, 10), new Trip(2, 4, null, 20)];
        $lines = self::build($trips, [4 => 'AB-123-CD'], [])->lines('2027-03-14');
        $this->assertSame(['AB-123-CD · sans conducteur · 10 km', 'AB-123-CD · sans conducteur · 20 km'], $lines);
        $names = array_map(fn ($c) => $c[0], self::$log);
        $this->assertSame(['forDay', 'vehicles.findMany'], $names);
    }
}
