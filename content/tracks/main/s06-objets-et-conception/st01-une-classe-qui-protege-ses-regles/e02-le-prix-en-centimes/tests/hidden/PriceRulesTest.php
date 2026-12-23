<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class PriceRulesTest extends TestCase
{
    #[TestDox('Une quantité négative est refusée')]
    public function test_quantite_negative(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Price::fromCents(1500)->multiply(-1);
    }

    #[TestDox('Zéro billet coûte zéro')]
    public function test_zero_billet(): void
    {
        $this->assertSame(0, Price::fromCents(1500)->multiply(0)->cents);
    }

    #[TestDox('Une remise au-dessus de 100 % est refusée')]
    public function test_remise_trop_forte(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Price::fromCents(1500)->withDiscount(101);
    }

    #[TestDox('Une remise négative est refusée')]
    public function test_remise_negative(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Price::fromCents(1500)->withDiscount(-5);
    }

    #[TestDox('Les remises de 0 % et de 100 % sont acceptées')]
    public function test_remises_limites(): void
    {
        $this->assertSame(1500, Price::fromCents(1500)->withDiscount(0)->cents);
        $this->assertSame(0, Price::fromCents(1500)->withDiscount(100)->cents);
    }

    #[TestDox('Le prix remisé est arrondi au centime le plus proche, une seule fois')]
    public function test_arrondi(): void
    {
        $this->assertSame(699, Price::fromCents(999)->withDiscount(30)->cents);
        $this->assertSame(503, Price::fromCents(1005)->withDiscount(50)->cents);
    }

    #[TestDox('Le prix d\'origine ne change jamais')]
    public function test_immuable(): void
    {
        $price = Price::fromCents(1500);
        $price->multiply(3);
        $price->withDiscount(50);
        $this->assertSame(1500, $price->cents);
    }

    #[TestDox('Les petits montants et les milliers s\'affichent correctement')]
    public function test_affichage(): void
    {
        $this->assertSame('0,05 €', Price::fromCents(5)->format());
        $this->assertSame('1 000,00 €', Price::fromCents(100000)->format());
        $this->assertSame('0,00 €', Price::fromCents(0)->format());
    }
}
