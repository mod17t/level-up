<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MaintenanceEdgeCasesTest extends TestCase
{
    private static function vehicle(string $plate, int $km, int $lastKm, ?string $lastDate): array
    {
        return ['plate' => $plate, 'km' => $km, 'lastServiceKm' => $lastKm, 'lastServiceDate' => $lastDate];
    }

    #[TestDox('15 000 km pile')]
    public function test_km_pile(): void
    {
        $this->assertTrue(Maintenance::isDue(self::vehicle('AA-100-AA', 45000, 30000, '2026-02-01'), '2026-03-01'), 'À 15 000 km pile, la révision est due.');
        $this->assertFalse(Maintenance::isDue(self::vehicle('AA-100-AA', 44999, 30000, '2026-02-01'), '2026-03-01'), 'À 14 999 km, elle ne l’est pas encore.');
    }

    #[TestDox('Un an pile')]
    public function test_un_an(): void
    {
        $this->assertTrue(Maintenance::isDue(self::vehicle('AA-100-AA', 1000, 0, '2025-03-01'), '2026-03-01'), 'Après 365 jours pile, la révision est due.');
        $this->assertFalse(Maintenance::isDue(self::vehicle('AA-100-AA', 1000, 0, '2025-03-02'), '2026-03-01'), 'Après 364 jours, elle ne l’est pas encore.');
    }

    #[TestDox('Une année bissextile')]
    public function test_bissextile(): void
    {
        $this->assertSame(366, Maintenance::daysSinceService(self::vehicle('AA-100-AA', 0, 0, '2028-01-01'), '2029-01-01'), 'Le nombre de jours tient compte des années bissextiles.');
    }

    #[TestDox('Jamais révisé')]
    public function test_jamais(): void
    {
        $this->assertTrue(Maintenance::isDue(self::vehicle('AA-100-AA', 10, 0, null), '2026-03-01'), 'Un véhicule jamais révisé est à envoyer.');
    }

    #[TestDox('Aucun véhicule')]
    public function test_vide(): void
    {
        $this->assertSame([], Maintenance::overdue([], '2026-03-01'), 'Sans véhicule, la liste est vide.');
    }
}
