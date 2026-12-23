<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class OdometerEdgeCasesTest extends TestCase
{
    #[TestDox('Liste vide ou d\'un seul relevé')]
    public function test_courtes(): void
    {
        $this->assertSame(-1, Odometer::firstDecrease([]), 'Sans relevé, aucune baisse.');
        $this->assertSame(-1, Odometer::firstDecrease([5000]), 'Un seul relevé ne peut pas baisser.');
    }

    #[TestDox('Baisse dès le deuxième relevé')]
    public function test_tot(): void
    {
        $this->assertSame(1, Odometer::firstDecrease([900, 899, 950]), 'La position du premier relevé qui baisse.');
    }

    #[TestDox('Plusieurs baisses : la première')]
    public function test_premiere(): void
    {
        $this->assertSame(2, Odometer::firstDecrease([100, 200, 150, 300, 120]), 'Seule la première baisse compte.');
    }

    #[TestDox('Des relevés égaux')]
    public function test_egaux(): void
    {
        $this->assertSame(-1, Odometer::firstDecrease([300, 300, 300]), 'Deux relevés égaux ne sont pas une baisse.');
    }

    #[TestDox('200 000 relevés')]
    public function test_volume(): void
    {
        $readings = range(0, 199_998);
        $readings[] = 5;
        $t = hrtime(true);
        $result = Odometer::firstDecrease($readings);
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertSame(199_999, $result, 'Le résultat est faux.');
        $this->assertLessThan(1000, $ms, sprintf('200 000 relevés en %d ms : trop lent.', $ms));
    }
}
