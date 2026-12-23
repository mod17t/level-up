<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TopCamerasTest extends TestCase
{
    private static function events(array $counts): array
    {
        $events = [];
        foreach ($counts as $camera => $n) {
            for ($i = 0; $i < $n; $i++) {
                $events[] = ['camera' => $camera, 'at' => '2026-11-30 07:00:00'];
            }
        }
        shuffle($events);
        return $events;
    }

    #[TestDox("Les trois caméras les plus bavardes, dans l'ordre")]
    public function test_les_trois_cameras_les_plus_bavardes_dans_l_ordre(): void
    {
        $result = TopCameras::find(self::events(['CAM-01' => 3, 'CAM-07' => 12, 'CAM-02' => 7, 'CAM-11' => 5]));
        $this->assertSame(
            ['CAM-07' => 12, 'CAM-02' => 7, 'CAM-11' => 5],
            $result,
            'Attendu : les 3 caméras avec le plus d\'événements, de la plus bavarde à la moins bavarde.'
        );
    }

    #[TestDox('Les égalités sont départagées par identifiant')]
    public function test_les_egalites_sont_departagees_par_identifiant(): void
    {
        $result = TopCameras::find(self::events(['CAM-09' => 4, 'CAM-03' => 4, 'CAM-05' => 4, 'CAM-01' => 4]));
        $this->assertSame(
            ['CAM-01' => 4, 'CAM-03' => 4, 'CAM-05' => 4],
            $result,
            'À nombre égal, les caméras doivent être classées par identifiant croissant.'
        );
    }
}
