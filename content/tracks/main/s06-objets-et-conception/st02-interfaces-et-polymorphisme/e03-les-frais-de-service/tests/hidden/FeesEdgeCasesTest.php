<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FeesEdgeCasesTest extends TestCase
{
    #[TestDox('Sur le web, jamais moins de 0,50 € de frais')]
    public function test_minimum_web(): void
    {
        $this->assertSame(50, FeePolicies::for('web')->fee(Price::fromCents(400))->cents);
        $this->assertSame(50, FeePolicies::for('web')->fee(Price::fromCents(0))->cents);
    }

    #[TestDox('Le pourcentage est arrondi au centime le plus proche')]
    public function test_arrondi(): void
    {
        $this->assertSame(63, (new PercentFee(5, 0))->fee(Price::fromCents(1250))->cents);
        $this->assertSame(62, (new PercentFee(5, 0))->fee(Price::fromCents(1249))->cents);
    }

    #[TestDox('Un canal inconnu est refusé')]
    public function test_canal_inconnu(): void
    {
        $this->expectException(InvalidArgumentException::class);
        FeePolicies::for('fax');
    }

    #[TestDox('Des paramètres invalides sont refusés dès la construction')]
    public function test_parametres_invalides(): void
    {
        foreach ([fn () => new FixedFee(-1), fn () => new PercentFee(101, 0), fn () => new PercentFee(-1, 0), fn () => new PercentFee(5, -50)] as $make) {
            try {
                $make();
                $this->fail('Une politique invalide a été créée');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    #[TestDox('L\'ancienne fonction serviceFee a été supprimée')]
    public function test_ancienne_fonction(): void
    {
        $this->assertFalse(function_exists('serviceFee'), 'serviceFee existe encore : un second chemin de calcul resterait possible');
    }
}
