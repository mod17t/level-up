<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class StatistiquesCasLimitesTest extends TestCase
{
    #[TestDox('Fractions déjà simples, entières ou plus grandes que 1')]
    public function test_formes(): void
    {
        $this->assertSame([7, 9], Statistiques::simplifier(7, 9), 'Une fraction déjà simplifiée reste telle quelle.');
        $this->assertSame([5, 1], Statistiques::simplifier(15, 3), 'Une fraction entière garde un dénominateur égal à 1.');
        $this->assertSame([7, 2], Statistiques::simplifier(84, 24), 'Une fraction plus grande que 1 se simplifie de la même façon.');
    }

    #[TestDox('Signe et zéro')]
    public function test_signe(): void
    {
        $this->assertSame([-3, 4], Statistiques::simplifier(6, -8), 'Le signe moins passe au numérateur.');
        $this->assertSame([3, 4], Statistiques::simplifier(-6, -8), 'Deux signes moins se compensent.');
        $this->assertSame([-1, 2], Statistiques::simplifier(-5, 10), 'Un numérateur négatif garde son signe.');
        $this->assertSame([0, 1], Statistiques::simplifier(0, -7), 'Une fraction nulle s’écrit 0/1.');
    }

    #[TestDox('Dénominateur nul refusé')]
    public function test_denominateur_nul(): void
    {
        $this->expectException(InvalidArgumentException::class);
        Statistiques::simplifier(3, 0);
    }

    #[TestDox('Pourcentages : total nul, cent pour cent, arrondi')]
    public function test_pourcentages(): void
    {
        $this->assertSame(0.0, Statistiques::pourcentage(0, 0), 'Sans match joué, le taux affiché est 0.');
        $this->assertSame(100.0, Statistiques::pourcentage(12, 12), 'Toutes les victoires : 100 %.');
        $this->assertSame(12.5, Statistiques::pourcentage(1, 8), 'Une victoire sur huit : 12,5 %.');
        $this->assertSame(33.3, Statistiques::pourcentage(1, 3), 'Le taux est arrondi à un chiffre après la virgule.');
        $this->assertSame(0.1, Statistiques::pourcentage(1, 999), 'Un petit taux reste visible après l’arrondi.');
    }

    #[TestDox('Moyennes pondérées')]
    public function test_moyennes(): void
    {
        $this->assertSame(12.33, Statistiques::moyennePonderee([12, 15, 10], [1, 1, 1]), 'Des poids égaux donnent la moyenne ordinaire, arrondie au centième.');
        $this->assertSame(16.0, Statistiques::moyennePonderee([8, 16], [0, 3]), 'Une valeur de poids nul ne compte pas.');
        $this->assertSame(13.75, Statistiques::moyennePonderee([12.5, 15], [1, 1]), 'Les valeurs peuvent avoir une virgule.');
    }

    #[TestDox('Moyennes impossibles refusées')]
    public function test_refus(): void
    {
        foreach ([fn () => Statistiques::moyennePonderee([1, 2], [1]), fn () => Statistiques::moyennePonderee([], []), fn () => Statistiques::moyennePonderee([5], [0])] as $appel) {
            try {
                $appel();
                $this->fail('Des tailles différentes ou une somme de poids nulle doivent lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
