<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class TarifFrontieresTest extends TestCase
{
    #[TestDox('Aux frontières des paliers')]
    public function test_frontieres_prix(): void
    {
        $this->assertSame([0, 500, 4500, 5000, 5400], array_map(fn (int $n) => Tarif::prix($n), [0, 1, 9, 10, 11]), 'Le premier palier s’arrête au dixième joueur inclus.');
        $this->assertSame([20600, 21000, 21300], array_map(fn (int $n) => Tarif::prix($n), [49, 50, 51]), 'Le deuxième palier s’arrête au cinquantième joueur inclus.');
    }

    #[TestDox('La grille ne fait aucun saut et ne baisse jamais')]
    public function test_croissante(): void
    {
        for ($n = 1; $n <= 120; $n++) {
            $ecart = Tarif::prix($n) - Tarif::prix($n - 1);
            $this->assertContains($ecart, [300, 400, 500], 'Chaque joueur supplémentaire ajoute le prix de son palier, sans saut entre deux paliers.');
        }
    }

    #[TestDox('Budgets aux frontières')]
    public function test_frontieres_budget(): void
    {
        $this->assertSame(0, Tarif::joueursMax(0), 'Un budget nul n’inscrit personne.');
        $this->assertSame(0, Tarif::joueursMax(499), 'Il manque un centime pour le premier joueur.');
        $this->assertSame(1, Tarif::joueursMax(500), 'Un budget de 5 € inscrit exactement un joueur.');
        $this->assertSame(10, Tarif::joueursMax(5000), 'Le budget pile du dixième joueur.');
        $this->assertSame(10, Tarif::joueursMax(5399), 'Un centime de moins que le prix du onzième joueur.');
        $this->assertSame(50, Tarif::joueursMax(21000), 'Le budget pile du cinquantième joueur.');
        $this->assertSame(51, Tarif::joueursMax(21300), 'Le premier joueur du dernier palier.');
    }

    #[TestDox('joueursMax est l’inverse de prix')]
    public function test_inverse(): void
    {
        for ($budget = 0; $budget <= 30000; $budget += 37) {
            $n = Tarif::joueursMax($budget);
            $this->assertLessThanOrEqual($budget, Tarif::prix($n), 'Le nombre de joueurs renvoyé doit tenir dans le budget.');
            $this->assertGreaterThan($budget, Tarif::prix($n + 1), 'Un joueur de plus doit dépasser le budget.');
        }
    }

    #[TestDox('Un budget énorme, sans attendre')]
    public function test_enorme(): void
    {
        $budget = 1_000_000_000_000_000;
        $n = Tarif::joueursMax($budget);
        $this->assertSame(3_333_333_333_313, $n, 'Un budget de 10¹⁵ centimes : la réponse doit venir sans essayer chaque nombre de joueurs.');
        $this->assertSame(999_999_999_999_900, Tarif::prix($n), 'Le prix d’un très grand nombre de joueurs suit le dernier palier.');
    }

    #[TestDox('Valeurs négatives refusées')]
    public function test_refus(): void
    {
        foreach ([fn () => Tarif::prix(-1), fn () => Tarif::joueursMax(-100)] as $appel) {
            try {
                $appel();
                $this->fail('Un nombre de joueurs ou un budget négatif doit lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
