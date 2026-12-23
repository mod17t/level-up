<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CarteEdgeCasesTest extends TestCase
{
    #[TestDox('Le nombre de tuiles aux deux bouts')]
    public function test_tuiles(): void
    {
        $this->assertSame(1, Carte::tuiles(0), 'Au niveau 0, une seule tuile couvre la zone.');
        $this->assertSame(4, Carte::tuiles(1), 'Chaque tuile est coupée dans la largeur et dans la hauteur.');
        $this->assertSame(4_611_686_018_427_387_904, Carte::tuiles(31), 'Le plus haut niveau doit rester exact.');
    }

    #[TestDox('Une précision égale à la largeur, ou atteinte tout juste')]
    public function test_egalites(): void
    {
        $this->assertSame(0, Carte::zoomMinimal(500, 500), 'Une tuile de la taille demandée suffit.');
        $this->assertSame(1, Carte::zoomMinimal(1_000, 500), 'Une tuile de la taille demandée suffit.');
        $this->assertSame(1, Carte::zoomMinimal(999, 500), 'Le côté d\'une tuile peut être plus petit que la précision.');
        $this->assertSame(10, Carte::zoomMinimal(1_024, 1), 'Une largeur qui est une puissance de 2.');
        $this->assertSame(11, Carte::zoomMinimal(1_025, 1), 'Juste au-dessus d\'une puissance de 2.');
    }

    #[TestDox('Un mètre de précision')]
    public function test_un_metre(): void
    {
        $this->assertSame(0, Carte::zoomMinimal(1, 1), 'Une zone d\'un mètre avec un mètre de précision.');
        $this->assertSame(1, Carte::zoomMinimal(2, 1), 'Une zone de deux mètres avec un mètre de précision.');
        $this->assertSame(2, Carte::zoomMinimal(3, 1), 'Une zone de trois mètres avec un mètre de précision.');
    }

    #[TestDox('De très grandes largeurs, au niveau près')]
    public function test_exact(): void
    {
        $this->assertSame(60, Carte::zoomMinimal(2 ** 60, 1), 'Le résultat doit être exact, même pour de très grandes largeurs.');
        $this->assertSame(61, Carte::zoomMinimal(2 ** 60 + 1, 1), 'Le résultat doit être exact, même pour de très grandes largeurs.');
        $this->assertSame(60, Carte::zoomMinimal(1_000_000_000_000_000_000, 1), 'Le résultat doit être exact, même pour de très grandes largeurs.');
        $this->assertSame(31, Carte::zoomMinimal(1_000_000_000_000_000_000, 500_000_000), 'Le résultat doit être exact, même pour de très grandes largeurs.');
    }

    #[TestDox('Les valeurs impossibles')]
    public function test_invalides(): void
    {
        foreach ([fn () => Carte::tuiles(-1), fn () => Carte::tuiles(32), fn () => Carte::zoomMinimal(0, 10), fn () => Carte::zoomMinimal(10, 0)] as $i => $appel) {
            try {
                $appel();
                $this->fail("Le cas impossible n° {$i} doit lever une InvalidArgumentException.");
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
