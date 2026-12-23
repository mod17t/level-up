<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RentabiliteSeuilsTest extends TestCase
{
    #[TestDox('Sans frais fixes')]
    public function test_sans_frais(): void
    {
        $this->assertSame(0, Rentabilite::seuil(0, 1500, 700), 'Sans frais fixes, l’équilibre est atteint sans aucun joueur.');
        $this->assertSame(0, Rentabilite::seuil(0, 1000, 1200), 'Même déficitaire par joueur, zéro joueur ne coûte rien.');
    }

    #[TestDox('Marge nulle')]
    public function test_marge_nulle(): void
    {
        $this->assertNull(Rentabilite::seuil(100, 900, 900), 'Un joueur qui rapporte autant qu’il coûte ne couvre jamais les frais fixes.');
    }

    #[TestDox('Division exacte et juste au-dessus')]
    public function test_frontieres(): void
    {
        $this->assertSame(1, Rentabilite::seuil(800, 1500, 700), 'Une marge égale aux frais suffit avec un joueur.');
        $this->assertSame(2, Rentabilite::seuil(801, 1500, 700), 'Un centime de frais de plus demande un second joueur.');
        $this->assertSame(1, Rentabilite::seuil(1, 2, 0), 'Un centime de frais, un joueur à deux centimes.');
    }

    #[TestDox('Frais énormes : réponse exacte et immédiate')]
    public function test_enorme(): void
    {
        $this->assertSame(1_000_000_000_000_000, Rentabilite::seuil(1_000_000_000_000_000, 1000, 999), 'Un centime de marge : autant de joueurs que de centimes de frais.');
        $this->assertSame(50_000_000_000_000_001, Rentabilite::seuil(100_000_000_000_000_001, 3, 1), 'L’arrondi vers le haut doit rester exact, même là où un nombre à virgule perd les unités.');
    }

    #[TestDox('Prix minimaux')]
    public function test_prix(): void
    {
        $this->assertSame(1500, Rentabilite::prixMinimal(40000, 700, 50), 'Quand la division tombe juste, aucun centime n’est ajouté.');
        $this->assertSame(1521, Rentabilite::prixMinimal(41001, 700, 50), 'Un centime de frais en plus se répercute sur le prix, arrondi vers le haut.');
        $this->assertSame(700, Rentabilite::prixMinimal(0, 700, 10), 'Sans frais fixes, le prix couvre juste le coût par joueur.');
        $this->assertSame(41700, Rentabilite::prixMinimal(41000, 700, 1), 'Un joueur seul paie tous les frais.');
        $this->assertSame(1_000_000_000_000_001, Rentabilite::prixMinimal(100_000_000_000_000_001, 0, 100), 'Le prix doit rester exact pour des frais énormes.');
    }

    #[TestDox('Valeurs impossibles refusées')]
    public function test_refus(): void
    {
        foreach ([fn () => Rentabilite::prixMinimal(1000, 100, 0), fn () => Rentabilite::seuil(-1, 100, 50), fn () => Rentabilite::prixMinimal(1000, -5, 3)] as $appel) {
            try {
                $appel();
                $this->fail('Un montant négatif ou un nombre de joueurs inférieur à 1 doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
