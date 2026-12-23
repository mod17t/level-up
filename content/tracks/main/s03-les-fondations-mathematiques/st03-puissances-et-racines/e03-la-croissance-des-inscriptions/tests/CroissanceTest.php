<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CroissanceTest extends TestCase
{
    #[TestDox('De 3 inscrits à 3 000 : 10 jours')]
    public function test_jours(): void
    {
        $this->assertSame(10, Croissance::jours(3, 3000), 'Après 9 jours : 1 536 inscrits ; après 10 jours : 3 072.');
    }

    #[TestDox('Grille pour 50 joueurs, puis pour 49')]
    public function test_cote(): void
    {
        $this->assertSame(8, Croissance::cote(50), 'Une grille 7 × 7 n’a que 49 cases.');
        $this->assertSame(7, Croissance::cote(49), '49 joueurs remplissent exactement une grille 7 × 7.');
    }
}
