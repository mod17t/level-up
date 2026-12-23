<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ShowTest extends TestCase
{
    #[TestDox('Un spectacle neuf : toutes les places sont libres')]
    public function test_neuf(): void
    {
        $show = new Show('Quatuor du soir', 300);
        $this->assertSame('Quatuor du soir', $show->title());
        $this->assertSame(300, $show->capacity());
        $this->assertSame(0, $show->booked());
        $this->assertSame(300, $show->remaining());
    }

    #[TestDox('Réserver puis annuler met à jour les places restantes')]
    public function test_reserver_annuler(): void
    {
        $show = new Show('Quatuor du soir', 300);
        $show->book(120);
        $show->cancel(20);
        $this->assertSame(100, $show->booked());
        $this->assertSame(200, $show->remaining());
    }

    #[TestDox('On ne réserve pas plus que les places restantes')]
    public function test_complet(): void
    {
        $show = new Show('Quatuor du soir', 300);
        $show->book(299);
        $this->expectException(DomainException::class);
        $show->book(2);
    }
}
