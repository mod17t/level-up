<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TopCamerasTest extends TestCase
{
    #[TestDox('Les trois plus bavardes, de la plus à la moins bavarde')]
    public function test_trois(): void
    {
        $counts = ['hall' => 40, 'quai' => 95, 'toit' => 3, 'parking' => 61, 'portail' => 12];
        $this->assertSame(['quai', 'parking', 'hall'], TopCameras::top($counts, 3));
    }

    #[TestDox('À nombre égal, ordre alphabétique')]
    public function test_egalite(): void
    {
        $this->assertSame(['b', 'c', 'a'], TopCameras::top(['c' => 5, 'a' => 1, 'b' => 5], 3));
    }
}
