<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TelemetryImportTest extends TestCase
{
    #[TestDox('Un petit fichier : importés, rejetés et distances')]
    public function test_petit_fichier(): void
    {
        $report = TelemetryImport::run([
            "# export du 10/03/2027\n",
            "AB-123-CD;2027-03-10T08:15:00;48213;active\n",
            "EF-456-GH;2027-03-10T08:16:30;1200;repair\n",
            "AB-123-CD;2027-03-10T09:15:00;48290;active\n",
            "EF-456-GH;2027-03-10T09:20:00;1100;repair\n",
            "IJ-789-KL;2027-03-10T09:21:00;500;parked\n",
        ]);
        $this->assertSame(3, $report->imported);
        $this->assertSame([5 => 'compteur', 6 => 'statut'], $report->rejected);
        $this->assertSame(['AB-123-CD' => 77, 'EF-456-GH' => 0], $report->distances);
    }

    #[TestDox('Un fichier vide donne un rapport vide')]
    public function test_vide(): void
    {
        $report = TelemetryImport::run([]);
        $this->assertSame(0, $report->imported);
        $this->assertSame([], $report->rejected);
        $this->assertSame([], $report->distances);
    }
}
