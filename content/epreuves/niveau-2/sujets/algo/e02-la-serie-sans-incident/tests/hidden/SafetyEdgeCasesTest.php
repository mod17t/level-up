<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class SafetyEdgeCasesTest extends TestCase
{
    #[TestDox('Des incidents dans le désordre')]
    public function test_desordre(): void
    {
        $this->assertSame(6, Safety::longestStreak(20, [15, 2, 9]), 'Les jours d’incident arrivent dans le désordre.');
    }

    #[TestDox('La série finale')]
    public function test_fin(): void
    {
        $this->assertSame(6, Safety::longestStreak(10, [1, 3, 4]), 'La série après le dernier incident compte.');
    }

    #[TestDox('Des doublons')]
    public function test_doublons(): void
    {
        $this->assertSame(2, Safety::longestStreak(6, [3, 3, 6, 3, 6]), 'Plusieurs incidents le même jour comptent pour un seul jour.');
    }

    #[TestDox('Un incident chaque jour')]
    public function test_chaque_jour(): void
    {
        $this->assertSame(0, Safety::longestStreak(3, [1, 2, 3]), 'Sans jour tranquille, la réponse est 0.');
    }

    #[TestDox('Une année entière')]
    public function test_annee(): void
    {
        $this->assertSame(365, Safety::longestStreak(365, []), 'Une année sans incident est une seule série.');
        $this->assertSame(365, Safety::longestStreak(366, [366, 366]), 'Le dernier jour de la période peut avoir un incident.');
        $this->assertSame(199, Safety::longestStreak(366, [300, 100, 50, 301]), 'La plus longue série peut se trouver au milieu.');
    }
}
