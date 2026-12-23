<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ShowRulesTest extends TestCase
{
    #[TestDox('Un titre vide ou fait d\'espaces est refusé')]
    public function test_titre_vide(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new Show('   ', 300);
    }

    #[TestDox('Une capacité de zéro place est refusée')]
    public function test_capacite_nulle(): void
    {
        $this->expectException(InvalidArgumentException::class);
        new Show('Quatuor du soir', 0);
    }

    #[TestDox('Le titre est enregistré sans les espaces autour')]
    public function test_titre_nettoye(): void
    {
        $this->assertSame('Ballet', (new Show('  Ballet ', 10))->title());
    }

    #[TestDox('Réserver zéro place ou un nombre négatif est refusé')]
    public function test_reservation_invalide(): void
    {
        $show = new Show('Ballet', 10);
        foreach ([0, -3] as $seats) {
            try {
                $show->book($seats);
                $this->fail("book($seats) aurait dû être refusé");
            } catch (InvalidArgumentException) {
            }
        }
        $this->assertSame(0, $show->booked());
    }

    #[TestDox('La dernière place se réserve, pas une de plus')]
    public function test_derniere_place(): void
    {
        $show = new Show('Ballet', 10);
        $show->book(10);
        $this->assertSame(0, $show->remaining());
        $this->expectException(DomainException::class);
        $show->book(1);
    }

    #[TestDox('Une réservation refusée ne modifie rien')]
    public function test_refus_sans_effet(): void
    {
        $show = new Show('Ballet', 10);
        $show->book(8);
        try {
            $show->book(5);
        } catch (DomainException) {
        }
        $this->assertSame(8, $show->booked());
        $this->assertSame(2, $show->remaining());
    }

    #[TestDox('On n\'annule pas plus que les places réservées, ni zéro place')]
    public function test_annulation_invalide(): void
    {
        $show = new Show('Ballet', 10);
        $show->book(3);
        try {
            $show->cancel(4);
            $this->fail('cancel(4) aurait dû être refusé');
        } catch (DomainException) {
        }
        try {
            $show->cancel(0);
            $this->fail('cancel(0) aurait dû être refusé');
        } catch (InvalidArgumentException) {
        }
        $this->assertSame(3, $show->booked());
    }

    #[TestDox('Les places réservées ne se modifient pas de l\'extérieur')]
    public function test_encapsulation(): void
    {
        foreach ((new ReflectionClass(Show::class))->getProperties() as $p) {
            $this->assertFalse($p->isPublic() && !$p->isReadOnly(), "La propriété \${$p->getName()} est modifiable de l'extérieur");
        }
    }
}
