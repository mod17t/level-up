<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FeeCalculatorTest extends TestCase
{
    #[TestDox('Les canaux standard gardent leurs frais')]
    public function test_standard(): void
    {
        $fees = FeeCalculator::standard();
        $this->assertSame(['guichet', 'web', 'telephone'], $fees->channels());
        $this->assertSame(150, $fees->fee('web', Price::fromCents(3000))->cents);
        $this->assertSame(150, $fees->fee('telephone', Price::fromCents(3000))->cents);
    }

    #[TestDox('Le canal « borne » s\'ajoute sans modifier FeeCalculator')]
    public function test_borne(): void
    {
        $fees = new FeeCalculator(['guichet' => new NoFee(), 'borne' => new FixedFee(100)]);
        $this->assertSame(100, $fees->fee('borne', Price::fromCents(3000))->cents);
    }
}
