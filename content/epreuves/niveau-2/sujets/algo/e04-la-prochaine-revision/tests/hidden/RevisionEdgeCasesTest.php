<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class RevisionEdgeCasesTest extends TestCase
{
    #[TestDox('Un véhicule neuf')]
    public function test_neuf(): void
    {
        $this->assertSame(15_000, Revision::prochaine(0, 15_000), 'Un véhicule à 0 km n\'a pas encore eu de révision.');
        $this->assertSame(50, Revision::joursAvant(0, 300, 15_000), 'Le nombre de jours pour aller de 0 à la première révision.');
    }

    #[TestDox('Un nombre de jours qui tombe juste')]
    public function test_juste(): void
    {
        $this->assertSame(1, Revision::joursAvant(29_700, 300, 15_000), 'Atteindre exactement la révision suffit.');
        $this->assertSame(2, Revision::joursAvant(29_400, 300, 15_000), 'Atteindre exactement la révision suffit.');
    }

    #[TestDox('Juste après une révision')]
    public function test_apres(): void
    {
        $this->assertSame(1, Revision::joursAvant(30_000, 15_000, 15_000), 'Juste après une révision, la suivante est un intervalle plus loin.');
        $this->assertSame(15, Revision::joursAvant(30_000, 1_000, 15_000), 'Juste après une révision, la suivante est un intervalle plus loin.');
        $this->assertSame(1, Revision::joursAvant(29_999, 5_000, 15_000), 'Un seul jour peut dépasser largement la révision.');
    }

    #[TestDox('Un intervalle de 1 km')]
    public function test_intervalle_unitaire(): void
    {
        $this->assertSame(8, Revision::prochaine(7, 1), 'Le multiple suivant, même avec un intervalle de 1.');
    }

    #[TestDox('De très grands kilométrages, sans attendre')]
    public function test_volume(): void
    {
        $t = hrtime(true);
        $this->assertSame(1_000_000_000_000_000, Revision::prochaine(999_999_999_999_999, 1_000_000_000_000_000), 'Le calcul doit rester exact.');
        $this->assertSame(1_000_000_000_000_000, Revision::joursAvant(0, 1, 1_000_000_000_000_000), 'Le calcul doit rester exact.');
        $this->assertSame(333_333_333_334, Revision::joursAvant(0, 3, 1_000_000_000_000), 'Le calcul doit rester exact.');
        $ms = (hrtime(true) - $t) / 1e6;
        $this->assertLessThan(500, $ms, sprintf('%d ms : la réponse doit être immédiate.', $ms));
    }

    #[TestDox('Les valeurs impossibles')]
    public function test_invalides(): void
    {
        foreach ([fn () => Revision::prochaine(-1, 15_000), fn () => Revision::prochaine(100, 0), fn () => Revision::joursAvant(100, 0, 15_000), fn () => Revision::joursAvant(-5, 10, 15_000), fn () => Revision::joursAvant(100, 10, -2)] as $i => $appel) {
            try {
                $appel();
                $this->fail("Le cas impossible n° {$i} doit lever une InvalidArgumentException.");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
