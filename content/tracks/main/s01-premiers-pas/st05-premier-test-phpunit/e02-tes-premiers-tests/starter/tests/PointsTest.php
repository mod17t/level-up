<?php

use PHPUnit\Framework\TestCase;

final class PointsTest extends TestCase
{
    public function test_une_victoire_rapporte_3_points(): void
    {
        $this->assertSame(3, Points::forMatch(2, 1));
    }

    // Ajoute tes tests ici : un par règle, et les cas limites.
}
