<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CameraIndexTest extends TestCase
{
    private static function sample(): CameraIndex
    {
        $index = new CameraIndex();
        foreach ([4100 => 'Hall', 2050 => 'Quai A', 6200 => 'Parking', 900 => 'Toit', 3000 => 'Quai B', 8000 => 'Portail'] as $id => $name) {
            $index->insert($id, $name);
        }
        return $index;
    }

    #[TestDox('Les numéros sortent triés, et on retrouve un nom')]
    public function test_tri_et_recherche(): void
    {
        $index = self::sample();
        $this->assertSame([900, 2050, 3000, 4100, 6200, 8000], $index->ids());
        $this->assertSame('Quai B', $index->find(3000));
        $this->assertNull($index->find(3001));
    }

    #[TestDox('Les caméras entre 2 000 et 5 000')]
    public function test_intervalle(): void
    {
        $this->assertSame(['Quai A', 'Quai B', 'Hall'], self::sample()->range(2000, 5000));
    }

    #[TestDox('La hauteur de l\'arbre')]
    public function test_hauteur(): void
    {
        $this->assertSame(3, self::sample()->height());
    }
}
