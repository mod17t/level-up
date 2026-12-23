<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TourEdgeCasesTest extends TestCase
{
    #[TestDox('Aucun trajet')]
    public function test_aucun_trajet(): void
    {
        $this->assertSame(0, Tour::longest([], 100), 'Sans trajet, la réponse est 0.');
    }

    #[TestDox('Des trajets nuls')]
    public function test_trajets_nuls(): void
    {
        $this->assertSame(5, Tour::longest([0, 0, 100, 0, 0, 30], 100), 'Un trajet de 0 km compte dans la suite.');
    }

    #[TestDox('Exactement l\'autonomie')]
    public function test_exactement(): void
    {
        $this->assertSame(2, Tour::longest([60, 40, 70], 100), 'Une somme égale à l\'autonomie tient.');
    }

    #[TestDox('Un trajet trop long au milieu')]
    public function test_trajet_trop_long(): void
    {
        $this->assertSame(3, Tour::longest([10, 10, 500, 10, 10, 10], 100), 'Un trajet trop long coupe la suite.');
    }

    #[TestDox('200 000 trajets')]
    public function test_volume(): void
    {
        $legs = [];
        for ($i = 0; $i < 200_000; $i++) {
            $legs[] = ($i * 37) % 50;
        }
        $t = hrtime(true);
        $result = Tour::longest($legs, 5_000);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertGreaterThan(150, $result, 'Le résultat est faux.');
        $this->assertLessThan(1000, $ms, sprintf('200 000 trajets en %d ms : trop lent.', $ms));
    }
}
