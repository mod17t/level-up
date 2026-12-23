<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class MaintenanceTest extends TestCase
{
    private static function vehicle(string $plate, int $km, int $lastKm, ?string $lastDate): array
    {
        return ['plate' => $plate, 'km' => $km, 'lastServiceKm' => $lastKm, 'lastServiceDate' => $lastDate];
    }

    #[TestDox('Étape 1 : les kilomètres depuis la révision')]
    public function test_etape_1(): void
    {
        $this->assertSame(18200, Maintenance::kmSinceService(self::vehicle('AB-123-CD', 48200, 30000, '2025-06-10')));
    }

    #[TestDox('Étape 2 : les jours depuis la révision')]
    public function test_etape_2(): void
    {
        $this->assertSame(30, Maintenance::daysSinceService(self::vehicle('AB-123-CD', 0, 0, '2026-03-01'), '2026-03-31'));
        $this->assertNull(Maintenance::daysSinceService(self::vehicle('AB-123-CD', 0, 0, null), '2026-03-31'));
    }

    #[TestDox('Étape 3 : révision due par les kilomètres ou par la date')]
    public function test_etape_3(): void
    {
        $this->assertTrue(Maintenance::isDue(self::vehicle('AB-123-CD', 50000, 30000, '2026-01-10'), '2026-03-01'));
        $this->assertTrue(Maintenance::isDue(self::vehicle('AB-123-CD', 31000, 30000, '2024-11-02'), '2026-03-01'));
        $this->assertFalse(Maintenance::isDue(self::vehicle('AB-123-CD', 31000, 30000, '2026-01-10'), '2026-03-01'));
    }

    #[TestDox('Étape 4 : la liste du matin')]
    public function test_etape_4(): void
    {
        $this->assertSame(['GH-220-JK', 'ZX-901-WV'], Maintenance::overdue([
            self::vehicle('ZX-901-WV', 70000, 50000, '2026-01-10'),
            self::vehicle('LM-555-NP', 12000, 10000, '2026-02-01'),
            self::vehicle('GH-220-JK', 8000, 0, '2024-05-14'),
        ], '2026-03-01'));
    }
}
