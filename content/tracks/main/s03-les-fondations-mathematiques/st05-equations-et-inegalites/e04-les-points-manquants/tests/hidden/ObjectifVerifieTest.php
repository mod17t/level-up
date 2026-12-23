<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class ObjectifVerifieTest extends TestCase
{
    #[TestDox('Objectif déjà atteint ou dépassé')]
    public function test_atteint(): void
    {
        $this->assertSame(0, Objectif::victoiresNecessaires(30, 30, 0), 'Un objectif atteint ne demande aucune victoire, même sans match restant.');
        $this->assertSame(0, Objectif::victoiresNecessaires(31, 20, 5), 'Un objectif dépassé ne demande aucune victoire.');
    }

    #[TestDox('Points manquants multiples de 3, ou non')]
    public function test_arrondi(): void
    {
        $this->assertSame(3, Objectif::victoiresNecessaires(10, 19, 5), 'Cas où les points manquants sont un multiple exact des points d’une victoire.');
        $this->assertSame(4, Objectif::victoiresNecessaires(10, 20, 5), 'Cas où il manque un point de plus qu’un multiple des points d’une victoire.');
        $this->assertSame(1, Objectif::victoiresNecessaires(0, 1, 1), 'Un point manquant demande une victoire entière.');
    }

    #[TestDox('Juste assez de matchs')]
    public function test_juste_assez(): void
    {
        $this->assertSame(4, Objectif::victoiresNecessaires(14, 25, 4), 'Quatre victoires en quatre matchs, c’est encore possible.');
        $this->assertNull(Objectif::victoiresNecessaires(0, 1, 0), 'Sans match restant, aucun point ne peut être gagné.');
    }

    #[TestDox('Moyenne déjà assurée, ou premier match')]
    public function test_moyennes(): void
    {
        $this->assertSame(0, Objectif::scoreDernierMatch([20, 18], 10), 'Une moyenne déjà largement atteinte autorise un score nul.');
        $this->assertSame(10, Objectif::scoreDernierMatch([10, 10], 10), 'Pour garder une moyenne atteinte pile, le dernier match doit l’atteindre lui aussi.');
        $this->assertSame(7, Objectif::scoreDernierMatch([], 7), 'Sans match joué, le seul match doit atteindre la moyenne visée.');
        $this->assertSame(15, Objectif::scoreDernierMatch([10, 10, 10, 10], 11), 'Gagner un point de moyenne sur cinq matchs demande cinq points de plus au dernier.');
        $this->assertSame(1, Objectif::scoreDernierMatch([0, 0, 11], 3), 'Quatre matchs de moyenne 3 demandent 12 points : il en manque exactement un.');
    }

    #[TestDox('Le score trouvé atteint la moyenne, et le score juste en dessous non')]
    public function test_verification(): void
    {
        $scores = [3, 17, 8, 12, 0, 21];
        $s = Objectif::scoreDernierMatch($scores, 14);
        $this->assertGreaterThanOrEqual(14 * 7, array_sum($scores) + $s, 'Le score trouvé doit atteindre la moyenne visée.');
        $this->assertLessThan(14 * 7, array_sum($scores) + $s - 1, 'Un point de moins ne doit plus suffire.');
        $this->assertSame(37, $s, 'Le score renvoyé doit être le plus petit entier qui atteint la moyenne visée.');
    }

    #[TestDox('Valeurs impossibles refusées')]
    public function test_refus(): void
    {
        foreach ([fn () => Objectif::victoiresNecessaires(-3, 10, 2), fn () => Objectif::victoiresNecessaires(3, 10, -1), fn () => Objectif::scoreDernierMatch([4, -2], 5)] as $appel) {
            try {
                $appel();
                $this->fail('Des points, des matchs ou un score négatifs doivent lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
