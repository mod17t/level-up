<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class IncidentsEdgeCasesTest extends TestCase
{
    private static function alert(string $sensor, string $zone, string $level, string $at): array
    {
        return ['sensor' => $sensor, 'zone' => $zone, 'level' => $level, 'at' => $at];
    }

    #[TestDox('Aucune alerte')]
    public function test_vide(): void
    {
        $this->assertSame([], Incidents::group([]));
    }

    #[TestDox('10 minutes d’écart : même incident ; 11 minutes : un nouveau')]
    public function test_ecart(): void
    {
        $this->assertEquals([
            new Incident('Nord', '09:55', '10:05', 2, ['A', 'B'], Severity::Warning),
            new Incident('Nord', '10:16', '10:16', 1, ['C'], Severity::Critical),
        ], Incidents::group([
            self::alert('A', 'Nord', 'warning', '09:55'),
            self::alert('B', 'Nord', 'warning', '10:05'),
            self::alert('C', 'Nord', 'critical', '10:16'),
        ]), 'L’écart se compte en minutes, d’une heure à l’autre : 09:55 → 10:05 fait 10 minutes.');
    }

    #[TestDox('L’écart se mesure depuis l’alerte précédente, pas depuis le début')]
    public function test_chaine(): void
    {
        $this->assertEquals([new Incident('Ouest', '04:00', '04:30', 4, ['S-1', 'S-2'], Severity::Warning)], Incidents::group([
            self::alert('S-1', 'Ouest', 'warning', '04:30'),
            self::alert('S-2', 'Ouest', 'warning', '04:10'),
            self::alert('S-1', 'Ouest', 'warning', '04:00'),
            self::alert('S-2', 'Ouest', 'warning', '04:20'),
        ]));
    }

    #[TestDox('Les zones ne se mélangent pas')]
    public function test_zones(): void
    {
        $this->assertEquals([
            new Incident('Nord', '05:00', '05:04', 2, ['N-1'], Severity::Critical),
            new Incident('Sud', '05:00', '05:06', 2, ['S-1', 'S-2'], Severity::Warning),
            new Incident('Est', '05:02', '05:02', 1, ['E-1'], Severity::Critical),
        ], Incidents::group([
            self::alert('S-2', 'Sud', 'warning', '05:06'),
            self::alert('N-1', 'Nord', 'warning', '05:00'),
            self::alert('E-1', 'Est', 'critical', '05:02'),
            self::alert('S-1', 'Sud', 'warning', '05:00'),
            self::alert('N-1', 'Nord', 'critical', '05:04'),
        ]), 'Triés par début, puis par zone.');
    }

    #[TestDox('Le bruit : ses trois conditions')]
    public function test_bruit(): void
    {
        $this->assertSame([], Incidents::group([
            self::alert('S-1', 'Nord', 'warning', '06:00'),
            self::alert('S-1', 'Nord', 'warning', '06:05'),
        ]), 'Deux avertissements d’un seul capteur : du bruit.');

        $this->assertEquals([new Incident('Nord', '06:00', '06:10', 3, ['S-1'], Severity::Warning)], Incidents::group([
            self::alert('S-1', 'Nord', 'warning', '06:00'),
            self::alert('S-1', 'Nord', 'warning', '06:05'),
            self::alert('S-1', 'Nord', 'warning', '06:10'),
        ]), 'Trois alertes : ce n’est plus du bruit.');

        $this->assertEquals([new Incident('Nord', '06:00', '06:00', 1, ['S-1'], Severity::Critical)], Incidents::group([
            self::alert('S-1', 'Nord', 'critical', '06:00'),
        ]), 'Une alerte critique n’est jamais du bruit.');
    }

    #[TestDox('Capteurs distincts et triés')]
    public function test_capteurs(): void
    {
        $this->assertEquals([new Incident('Sud', '07:00', '07:12', 5, ['S-10', 'S-2', 'S-3'], Severity::Warning)], Incidents::group([
            self::alert('S-3', 'Sud', 'warning', '07:00'),
            self::alert('S-2', 'Sud', 'warning', '07:03'),
            self::alert('S-3', 'Sud', 'warning', '07:06'),
            self::alert('S-10', 'Sud', 'warning', '07:09'),
            self::alert('S-2', 'Sud', 'warning', '07:12'),
        ]), 'Chaque capteur une seule fois, par ordre alphabétique.');
    }

    #[TestDox('Une journée chargée')]
    public function test_volume(): void
    {
        $alerts = [];
        for ($i = 0; $i < 3000; $i++) {
            $minute = ($i * 37) % 1440;
            $alerts[] = self::alert('S-' . ($i % 5), ['Nord', 'Sud', 'Est'][$i % 3], $i % 50 === 0 ? 'critical' : 'warning', sprintf('%02d:%02d', intdiv($minute, 60), $minute % 60));
        }
        $t = hrtime(true);
        $incidents = Incidents::group($alerts);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertCount(3, $incidents, 'Chaque zone reçoit une alerte toutes les quelques minutes toute la journée : un seul incident par zone.');
        $this->assertSame(1000, $incidents[0]->count);
        $this->assertLessThan(1500, $ms, sprintf('3 000 alertes en %d ms : trop lent.', $ms));
    }
}
