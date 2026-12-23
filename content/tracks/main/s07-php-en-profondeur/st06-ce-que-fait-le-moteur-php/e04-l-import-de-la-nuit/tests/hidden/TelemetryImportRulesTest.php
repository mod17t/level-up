<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TelemetryImportRulesTest extends TestCase
{
    #[TestDox('Une ligne mal formée est rejetée pour son format')]
    public function test_format(): void
    {
        $badFormat = [
            'trois champs' => 'AB-123-CD;2027-03-10T08:15:00;48213',
            'cinq champs' => 'AB-123-CD;2027-03-10T08:15:00;48213;active;x',
            'plaque vide' => ';2027-03-10T08:15:00;48213;active',
            'date en français' => 'AB-123-CD;10/03/2027 08:15;48213;active',
            'date impossible' => 'AB-123-CD;2027-02-30T08:15:00;48213;active',
            'date sans heure' => 'AB-123-CD;2027-03-10;48213;active',
            'kilométrage négatif' => 'AB-123-CD;2027-03-10T08:15:00;-3;active',
            'kilométrage décimal' => 'AB-123-CD;2027-03-10T08:15:00;12.5;active',
            'kilométrage vide' => 'AB-123-CD;2027-03-10T08:15:00;;active',
        ];
        $wrong = [];
        foreach ($badFormat as $case => $line) {
            $report = TelemetryImport::run(['AB-123-CD;2027-03-10T07:00:00;100;active', $line]);
            if ($report->rejected !== [2 => 'format'] || $report->imported !== 1) {
                $wrong[] = $case;
            }
        }
        $this->assertSame([], $wrong, 'Ces lignes mal formées auraient dû être rejetées pour leur format, sans empêcher la ligne valide.');
    }

    #[TestDox('Le format est vérifié avant le statut')]
    public function test_ordre_des_motifs(): void
    {
        $report = TelemetryImport::run(['AB-123-CD;2027-03-10T08:15:00;abc;parked']);
        $this->assertSame([1 => 'format'], $report->rejected);
    }

    #[TestDox('Le statut est vérifié avant le compteur')]
    public function test_statut_avant_compteur(): void
    {
        $report = TelemetryImport::run(['AB-123-CD;2027-03-10T08:15:00;500;active', 'AB-123-CD;2027-03-10T09:15:00;400;Active']);
        $this->assertSame([2 => 'statut'], $report->rejected);
    }

    #[TestDox('Le compteur se compare au dernier relevé importé, pas au dernier lu')]
    public function test_compteur_dernier_importe(): void
    {
        $report = TelemetryImport::run([
            'AB-123-CD;2027-03-10T08:00:00;1000;active',
            'AB-123-CD;2027-03-10T09:00:00;900;active',
            'AB-123-CD;2027-03-10T10:00:00;950;active',
            'AB-123-CD;2027-03-10T11:00:00;1000;active',
            'AB-123-CD;2027-03-10T12:00:00;1300;active',
        ]);
        $this->assertSame([2 => 'compteur', 3 => 'compteur'], $report->rejected);
        $this->assertSame(['AB-123-CD' => 300], $report->distances);
        $this->assertSame(3, $report->imported);
    }

    #[TestDox('Une ligne rejetée ne compte pas dans les distances')]
    public function test_rejet_sans_effet(): void
    {
        $report = TelemetryImport::run([
            'AB-123-CD;2027-03-10T08:00:00;99999;broken',
            'AB-123-CD;2027-03-10T09:00:00;1000;active',
            'AB-123-CD;2027-03-10T10:00:00;1200;retired',
        ]);
        $this->assertSame(['AB-123-CD' => 200], $report->distances);
        $this->assertSame([1 => 'statut'], $report->rejected);
    }

    #[TestDox('Lignes vides, commentaires et espaces : sautés mais numérotés')]
    public function test_sauts(): void
    {
        $report = TelemetryImport::run(["\n", "  # rien\n", "   \r\n", "  AB-123-CD;2027-03-10T08:00:00;0;active  \r\n", 'cassé']);
        $this->assertSame(1, $report->imported);
        $this->assertSame([5 => 'format'], $report->rejected);
        $this->assertSame(['AB-123-CD' => 0], $report->distances);
    }

    #[TestDox('Les plaques sont indépendantes')]
    public function test_plaques(): void
    {
        $report = TelemetryImport::run([
            'A;2027-03-10T08:00:00;100;active',
            'B;2027-03-10T08:00:00;5000;active',
            'A;2027-03-10T09:00:00;160;active',
            'B;2027-03-10T09:00:00;5020;repair',
        ]);
        $this->assertSame(['A' => 60, 'B' => 20], $report->distances);
    }

    /** Flux de relevés valides, sur 50 véhicules. */
    private static function stream(int $lines, int &$pulled): Generator
    {
        for ($i = 0; $i < $lines; $i++) {
            $pulled++;
            $plate = 'V' . ($i % 50);
            $km = intdiv($i, 50) * 10;
            yield "$plate;2027-03-10T08:00:00;$km;active";
        }
    }

    #[TestDox('Un flux de 100 000 lignes, lu une seule fois, en mémoire constante')]
    public function test_gros_flux(): void
    {
        $pulled = 0;
        memory_reset_peak_usage();
        $before = memory_get_usage();
        $report = TelemetryImport::run(self::stream(100_000, $pulled));
        $peak = memory_get_peak_usage() - $before;
        $this->assertSame(100_000, $pulled);
        $this->assertSame(100_000, $report->imported);
        $this->assertSame(19_990, $report->distances['V0']);
        $this->assertCount(50, $report->distances);
        $this->assertLessThan(1_000_000, $peak, 'La mémoire grossit avec le nombre de lignes');
    }
}
