<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RentabiliteTest extends TestCase
{
    #[TestDox('Seuils de l’exemple')]
    public function test_seuils(): void
    {
        $this->assertSame(50, Rentabilite::seuil(40000, 1500, 700), '8 € de marge par joueur pour 400 € de frais : 50 joueurs.');
        $this->assertSame(52, Rentabilite::seuil(41000, 1500, 700), '410 / 8 = 51,25 : il faut 52 joueurs.');
    }

    #[TestDox('Jamais rentable')]
    public function test_jamais(): void
    {
        $this->assertNull(Rentabilite::seuil(20000, 1000, 1200), 'Chaque joueur fait perdre 2 € : aucun seuil.');
    }

    #[TestDox('Prix minimal pour 50 joueurs')]
    public function test_prix(): void
    {
        $this->assertSame(1520, Rentabilite::prixMinimal(41000, 700, 50), '7 € de coût plus 410 € répartis sur 50 joueurs.');
    }
}
