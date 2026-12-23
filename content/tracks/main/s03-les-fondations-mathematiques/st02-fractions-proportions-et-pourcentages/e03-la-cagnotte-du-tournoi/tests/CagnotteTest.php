<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CagnotteTest extends TestCase
{
    #[TestDox('20 € avec −20 % puis −10 % : 14,40 €')]
    public function test_remises(): void
    {
        $this->assertSame(1440, Cagnotte::apresRemises(2000, [20, 10]), '2000 × 0,80 × 0,90 = 1440 centimes.');
    }

    #[TestDox('Partage exact : 50 %, 30 %, 20 %')]
    public function test_partage_exact(): void
    {
        $this->assertSame([5000, 3000, 2000], Cagnotte::repartir(10000, [50, 30, 20]), 'Chaque équipe reçoit sa part de 100 €.');
    }

    #[TestDox('Le centime restant va à la première équipe')]
    public function test_centime(): void
    {
        $this->assertSame([501, 300, 200], Cagnotte::repartir(1001, [50, 30, 20]), '500 + 300 + 200 = 1000 : le centime restant va à la première part.');
    }
}
