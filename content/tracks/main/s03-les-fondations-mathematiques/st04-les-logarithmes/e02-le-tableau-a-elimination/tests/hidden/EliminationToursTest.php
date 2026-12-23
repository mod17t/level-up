<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class EliminationToursTest extends TestCase
{
    #[TestDox('Un tableau déjà plein n’a aucune exemption')]
    public function test_plein(): void
    {
        $this->assertSame(0, Elimination::exempts(64), 'Avec 64 équipes, toutes les places sont prises.');
        $this->assertSame(0, Elimination::exempts(1), 'Une seule équipe : aucune place vide.');
        $this->assertSame(0, Elimination::exempts(2), 'Deux équipes : une finale directe.');
    }

    #[TestDox('Juste au-dessus d’une puissance de 2')]
    public function test_au_dessus(): void
    {
        $this->assertSame(63, Elimination::exempts(65), 'Cas d’une équipe de plus qu’une puissance de 2 : le tableau doit passer à la taille suivante.');
        $this->assertSame(1, Elimination::exempts(3), 'Cas de trois équipes, le plus petit tableau qui n’est pas plein.');
    }

    #[TestDox('Équipes en lice tour par tour')]
    public function test_tour_par_tour(): void
    {
        $this->assertSame([100, 64, 32, 16, 8, 4, 2], array_map(fn (int $t) => Elimination::enLice(100, $t), range(1, 7)), 'Après le premier tour, chaque tour divise par deux les équipes en lice.');
        $this->assertSame([16, 8, 4, 2], array_map(fn (int $t) => Elimination::enLice(16, $t), range(1, 4)), 'Un tableau plein se divise par deux dès le premier tour.');
        $this->assertSame([3, 2], [Elimination::enLice(3, 1), Elimination::enLice(3, 2)], 'Trois équipes : un match et une exemption, puis la finale.');
    }

    #[TestDox('Un très grand tournoi')]
    public function test_grand(): void
    {
        $this->assertSame(48_576, Elimination::exempts(1_000_000), 'Un très grand nombre d’équipes qui n’est pas une puissance de 2.');
        $this->assertSame(524_288, Elimination::enLice(1_000_000, 2), 'Après le premier tour, il reste exactement la moitié des places du tableau.');
    }

    #[TestDox('Tours inexistants refusés')]
    public function test_refus(): void
    {
        foreach ([fn () => Elimination::enLice(50, 0), fn () => Elimination::enLice(50, 7), fn () => Elimination::enLice(1, 1), fn () => Elimination::exempts(0)] as $appel) {
            try {
                $appel();
                $this->fail('Un tour hors du tournoi, ou un tournoi sans équipe, doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
