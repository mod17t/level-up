<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TicketPricingRulesTest extends TestCase
{
    /** Une règle qui enlève toujours 1 €, créée à l'exécution. */
    private static function minusOneEuro(): PricingRule
    {
        return new class implements PricingRule {
            public function apply(Price $price): Price { return Price::fromCents(max(0, $price->cents - 100)); }
        };
    }

    #[TestDox('Tarif réduit : −30 %')]
    public function test_reduit(): void
    {
        $this->assertSame(1750, TicketPricing::standard()->quote(Price::fromCents(2500), 'reduit', 'guichet', 1)->cents);
    }

    #[TestDox('Abonné sous le plafond : −20 % exactement')]
    public function test_abonne_sous_plafond(): void
    {
        $this->assertSame(2000, TicketPricing::standard()->quote(Price::fromCents(2500), 'abonne', 'guichet', 1)->cents);
    }

    #[TestDox('Les frais Web se calculent sur le prix remisé')]
    public function test_frais_sur_prix_remise(): void
    {
        // 4000 −30 % = 2800 ; 5 % de 2800 = 140 ; 2940 × 3
        $this->assertSame(8820, TicketPricing::standard()->quote(Price::fromCents(4000), 'reduit', 'web', 3)->cents);
    }

    #[TestDox('Le minimum des frais Web s\'applique au prix remisé')]
    public function test_minimum_web(): void
    {
        // 800 −30 % = 560 ; 5 % = 28, minimum 50
        $this->assertSame(610, TicketPricing::standard()->quote(Price::fromCents(800), 'reduit', 'web', 1)->cents);
    }

    #[TestDox('Catégorie inconnue : exception')]
    public function test_categorie_inconnue(): void
    {
        $this->expectException(InvalidArgumentException::class);
        TicketPricing::standard()->quote(Price::fromCents(2500), 'etudiant', 'guichet', 1);
    }

    #[TestDox('Canal inconnu : exception')]
    public function test_canal_inconnu(): void
    {
        $this->expectException(InvalidArgumentException::class);
        TicketPricing::standard()->quote(Price::fromCents(2500), 'plein', 'pigeon', 1);
    }

    #[TestDox('Quantité inférieure à 1 : exception')]
    public function test_quantite(): void
    {
        foreach ([0, -2] as $quantity) {
            try {
                TicketPricing::standard()->quote(Price::fromCents(2500), 'plein', 'guichet', $quantity);
                $this->fail('Une quantité nulle ou négative doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }

    #[TestDox('Les règles et les frais injectés sont ceux utilisés')]
    public function test_injection(): void
    {
        $pricing = new TicketPricing(['promo' => self::minusOneEuro()], new FeeCalculator(['kiosque' => new FixedFee(30)]));
        $this->assertSame(['promo'], $pricing->categories());
        $this->assertSame(2 * (1900 + 30), $pricing->quote(Price::fromCents(2000), 'promo', 'kiosque', 2)->cents);
    }

    #[TestDox('Une table de catégories invalide est refusée')]
    public function test_table_invalide(): void
    {
        $tables = [
            'vide' => [],
            'clé numérique' => [new NoDiscount()],
            'nom vide' => [' ' => new NoDiscount()],
            'pas une règle' => ['plein' => 'aucune'],
        ];
        foreach ($tables as $case => $categories) {
            try {
                new TicketPricing($categories, FeeCalculator::standard());
                $this->fail("Une table de catégories invalide doit lever une InvalidArgumentException (cas : $case).");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
