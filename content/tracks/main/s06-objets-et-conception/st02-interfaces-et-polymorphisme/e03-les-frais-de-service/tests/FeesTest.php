<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FeesTest extends TestCase
{
    #[TestDox('Au guichet, aucun frais')]
    public function test_guichet(): void
    {
        $this->assertSame(0, FeePolicies::for('guichet')->fee(Price::fromCents(3000))->cents);
    }

    #[TestDox('Sur le web, 5 % du prix : 1,50 € pour un billet à 30,00 €')]
    public function test_web(): void
    {
        $this->assertSame(150, FeePolicies::for('web')->fee(Price::fromCents(3000))->cents);
    }

    #[TestDox('Au téléphone, 1,50 € fixe')]
    public function test_telephone(): void
    {
        $this->assertSame(150, FeePolicies::for('telephone')->fee(Price::fromCents(800))->cents);
    }

    #[TestDox('Chaque politique respecte le contrat FeePolicy')]
    public function test_contrat(): void
    {
        foreach ([new NoFee(), new FixedFee(100), new PercentFee(5, 50)] as $policy) {
            $this->assertInstanceOf(FeePolicy::class, $policy);
        }
    }
}
