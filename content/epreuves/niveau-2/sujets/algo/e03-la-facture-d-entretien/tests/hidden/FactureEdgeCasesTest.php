<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class FactureEdgeCasesTest extends TestCase
{
    #[TestDox('La TVA est arrondie une seule fois, sur le total')]
    public function test_arrondi_du_total(): void
    {
        $this->assertSame(11, Facture::totalTtc([5, 5], 10), 'La TVA se calcule sur le total hors taxes, pas ligne par ligne.');
        $this->assertSame(35, Facture::totalTtc([10, 10, 10], 18), 'La TVA se calcule sur le total hors taxes, pas ligne par ligne.');
    }

    #[TestDox('Un demi-centime s\'arrondit au centime supérieur')]
    public function test_demi_centime(): void
    {
        $this->assertSame(6, Facture::totalTtc([5], 10), 'Un demi-centime de TVA compte pour un centime.');
        $this->assertSame(1370, Facture::totalTtc([1234], 11), 'La TVA est arrondie au centime le plus proche.');
    }

    #[TestDox('Sans ligne, ou sans TVA')]
    public function test_bords(): void
    {
        $this->assertSame(0, Facture::totalTtc([], 20), 'Une facture sans ligne vaut 0.');
        $this->assertSame(1999, Facture::totalTtc([1999], 0), 'Sans TVA, le montant ne change pas.');
        $this->assertSame(1999, Facture::htDepuisTtc(1999, 0), 'Sans TVA, le montant ne change pas.');
    }

    #[TestDox('Le hors taxes, à partir du toutes taxes comprises')]
    public function test_hors_taxes(): void
    {
        $this->assertSame(2500, Facture::htDepuisTtc(3000, 20), 'Le hors taxes augmenté de la TVA doit redonner le montant reçu.');
        $this->assertSame(1000, Facture::htDepuisTtc(1050, 5), 'Le hors taxes augmenté de la TVA doit redonner le montant reçu.');
        $this->assertSame(91, Facture::htDepuisTtc(100, 10), 'Le hors taxes est arrondi au centime le plus proche.');
        $this->assertSame(1, Facture::htDepuisTtc(1, 100), 'Un demi-centime s\'arrondit au centime supérieur.');
    }

    #[TestDox('De gros montants restent exacts')]
    public function test_gros_montants(): void
    {
        $this->assertSame(1_199_999_999_999, Facture::totalTtc([999_999_999_999], 20), 'Le calcul doit rester exact pour de gros montants.');
        $this->assertSame(1_000_000_000_000, Facture::htDepuisTtc(1_200_000_000_000, 20), 'Le calcul doit rester exact pour de gros montants.');
    }

    #[TestDox('Les valeurs impossibles')]
    public function test_invalides(): void
    {
        foreach ([fn () => Facture::totalTtc([100, -1], 20), fn () => Facture::totalTtc([100], 101), fn () => Facture::totalTtc([100], -1), fn () => Facture::htDepuisTtc(-5, 20), fn () => Facture::htDepuisTtc(100, 150)] as $i => $appel) {
            try {
                $appel();
                $this->fail("Le cas impossible n° {$i} doit lever une InvalidArgumentException.");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
