<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TopCamerasEdgeCasesTest extends TestCase
{
    #[TestDox('Aucun événement')]
    public function test_aucun_evenement(): void
    {
        $this->assertSame([], TopCameras::find([]), 'Sans événement, le résultat doit être un tableau vide.');
    }

    #[TestDox('Moins de caméras que la limite')]
    public function test_moins_de_cameras_que_la_limite(): void
    {
        $events = [['camera' => 'CAM-04', 'at' => 'x'], ['camera' => 'CAM-04', 'at' => 'y'], ['camera' => 'CAM-02', 'at' => 'z']];
        $this->assertSame(['CAM-04' => 2, 'CAM-02' => 1], TopCameras::find($events), 'S\'il y a moins de caméras que la limite, on les renvoie toutes.');
    }

    #[TestDox('La limite est respectée')]
    public function test_la_limite_est_respectee(): void
    {
        $events = [];
        foreach (range(1, 9) as $i) {
            for ($j = 0; $j < $i; $j++) {
                $events[] = ['camera' => sprintf('CAM-%02d', $i), 'at' => 'x'];
            }
        }
        $this->assertSame(['CAM-09' => 9, 'CAM-08' => 8], TopCameras::find($events, 2), 'Le paramètre $limit doit être respecté.');
    }

    #[TestDox("100 000 événements en moins d'une seconde")]
    public function test_cent_mille_evenements_en_moins_d_une_seconde(): void
    {
        $events = [];
        for ($i = 0; $i < 100_000; $i++) {
            $events[] = ['camera' => 'CAM-' . ($i * 7919 % 20000), 'at' => 'x'];
        }
        $start = hrtime(true);
        TopCameras::find($events);
        $ms = (hrtime(true) - $start) / 1e6;
        $this->assertLessThan(1000, $ms, sprintf('100 000 événements traités en %d ms : la solution n\'est pas assez efficace pour un vrai site.', $ms));
    }
}
