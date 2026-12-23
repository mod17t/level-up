<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TicketPricingTest extends TestCase
{
    #[TestDox('Plein tarif au guichet : le prix de base')]
    public function test_plein_guichet(): void
    {
        $this->assertSame(2500, TicketPricing::standard()->quote(Price::fromCents(2500), 'plein', 'guichet', 1)->cents);
    }

    #[TestDox('Abonné au téléphone, 2 billets à 40 € : 73 €')]
    public function test_exemple_du_ticket(): void
    {
        $this->assertSame(7300, TicketPricing::standard()->quote(Price::fromCents(4000), 'abonne', 'telephone', 2)->cents);
    }

    #[TestDox('Les trois catégories standard')]
    public function test_categories(): void
    {
        $this->assertSame(['plein', 'reduit', 'abonne'], TicketPricing::standard()->categories());
    }
}
