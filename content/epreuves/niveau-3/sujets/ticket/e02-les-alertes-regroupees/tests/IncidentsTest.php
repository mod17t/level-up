<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class IncidentsTest extends TestCase
{
    private static function alert(string $sensor, string $zone, string $level, string $at): array
    {
        return ['sensor' => $sensor, 'zone' => $zone, 'level' => $level, 'at' => $at];
    }

    #[TestDox('L’exemple du ticket')]
    public function test_exemple(): void
    {
        $this->assertEquals([new Incident('Nord', '02:00', '02:08', 2, ['S-1', 'S-2'], Severity::Critical)], Incidents::group([
            self::alert('S-4', 'Sud', 'warning', '02:10'),
            self::alert('S-2', 'Nord', 'warning', '02:00'),
            self::alert('S-1', 'Nord', 'critical', '02:08'),
            self::alert('S-4', 'Sud', 'warning', '02:15'),
        ]));
    }

    #[TestDox('Deux incidents dans la même zone')]
    public function test_deux_incidents(): void
    {
        $this->assertEquals([
            new Incident('Est', '01:00', '01:05', 2, ['S-7', 'S-8'], Severity::Warning),
            new Incident('Est', '03:30', '03:30', 1, ['S-9'], Severity::Critical),
        ], Incidents::group([
            self::alert('S-9', 'Est', 'critical', '03:30'),
            self::alert('S-7', 'Est', 'warning', '01:00'),
            self::alert('S-8', 'Est', 'warning', '01:05'),
        ]));
    }
}
