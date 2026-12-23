<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FeeCalculatorRulesTest extends TestCase
{
    #[TestDox('Un canal inconnu est refusé')]
    public function test_inconnu(): void
    {
        $this->expectException(InvalidArgumentException::class);
        FeeCalculator::standard()->fee('fax', Price::fromCents(1000));
    }

    #[TestDox('Une table vide est refusée')]
    public function test_vide(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new FeeCalculator([]);
    }

    #[TestDox('Une valeur qui n\'est pas une FeePolicy est refusée')]
    public function test_pas_une_politique(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new FeeCalculator(['web' => new NoFee(), 'borne' => 100]);
    }

    #[TestDox('Un nom de canal vide est refusé')]
    public function test_nom_vide(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new FeeCalculator(['' => new NoFee()]);
    }

    #[TestDox('Une table sans noms (liste) est refusée')]
    public function test_liste(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new FeeCalculator([new NoFee(), new FixedFee(100)]);
    }

    #[TestDox('Les canaux sont listés dans l\'ordre de la table')]
    public function test_ordre(): void
    {
        $fees = new FeeCalculator(['borne' => new FixedFee(100), 'guichet' => new NoFee()]);
        $this->assertSame(['borne', 'guichet'], $fees->channels());
    }
}
