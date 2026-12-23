<?php

use PHPUnit\Framework\TestCase;

final class PointsTest extends TestCase
{
    public function test_une_victoire_rapporte_3_points(): void
    {
        $this->assertSame(3, Points::forMatch(2, 1));
    }

    public function test_un_nul_rapporte_1_point(): void
    {
        $this->assertSame(1, Points::forMatch(2, 2));
    }

    public function test_un_zero_zero_est_un_nul(): void
    {
        $this->assertSame(1, Points::forMatch(0, 0));
    }

    public function test_une_defaite_rapporte_0_point(): void
    {
        $this->assertSame(0, Points::forMatch(0, 1));
    }

    public function test_le_total_additionne_tous_les_matchs(): void
    {
        $this->assertSame(7, Points::total([[2, 1], [0, 0], [0, 4], [3, 2]]));
    }

    public function test_le_total_sans_match_vaut_zero(): void
    {
        $this->assertSame(0, Points::total([]));
    }
}
