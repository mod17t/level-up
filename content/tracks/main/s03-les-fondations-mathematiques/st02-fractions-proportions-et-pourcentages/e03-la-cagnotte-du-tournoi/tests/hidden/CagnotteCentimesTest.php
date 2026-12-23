<?php

use PHPUnit\Framework\Attributes\TestDox;
use PHPUnit\Framework\TestCase;

final class CagnotteCentimesTest extends TestCase
{
    #[TestDox('Remises : aucune, nulle, totale')]
    public function test_extremes(): void
    {
        $this->assertSame(1999, Cagnotte::apresRemises(1999, []), 'Sans remise, le prix reste le même.');
        $this->assertSame(1999, Cagnotte::apresRemises(1999, [0]), 'Une remise de 0 % ne change rien.');
        $this->assertSame(0, Cagnotte::apresRemises(1999, [30, 100]), 'Une remise de 100 % rend l’inscription gratuite.');
    }

    #[TestDox('Un seul arrondi, à la fin')]
    public function test_un_seul_arrondi(): void
    {
        $this->assertSame(1806, Cagnotte::apresRemises(2499, [15, 15]), 'Deux remises successives dont le prix exact tombe entre deux centimes : arrondir après chaque remise donne un centime d’écart.');
        $this->assertSame(2400, Cagnotte::apresRemises(3333, [20, 10]), 'Deux remises différentes : le prix exact ne doit être arrondi qu’une seule fois, à la fin.');
        $this->assertSame(1699, Cagnotte::apresRemises(1999, [15]), 'Une seule remise dont le résultat exact a des fractions de centime : arrondi au centime le plus proche.');
    }

    #[TestDox('Remises multiples')]
    public function test_multiples(): void
    {
        $this->assertSame(32805, Cagnotte::apresRemises(50000, [10, 10, 10, 10]), 'Quatre remises successives de même taux.');
    }

    #[TestDox('Partages avec des centimes restants')]
    public function test_partages(): void
    {
        $this->assertSame([1, 0], Cagnotte::repartir(1, [50, 50]), 'Un seul centime revient à la première part.');
        $this->assertSame([34, 33, 33], Cagnotte::repartir(100, [34, 33, 33]), 'Un partage qui tombe juste ne déplace aucun centime.');
        $this->assertSame([3401, 3299, 3299], Cagnotte::repartir(9999, [34, 33, 33]), 'Chaque part est arrondie vers le bas, puis la première reçoit les centimes manquants.');
        $this->assertSame([999], Cagnotte::repartir(999, [100]), 'Une seule part reçoit toute la cagnotte.');
        $this->assertSame([0, 0, 0], Cagnotte::repartir(0, [50, 30, 20]), 'Une cagnotte vide donne des parts nulles.');
    }

    #[TestDox('Le total distribué est toujours exact')]
    public function test_total(): void
    {
        foreach ([[123457, [40, 25, 20, 10, 5]], [7, [10, 20, 30, 40]], [100003, [1, 1, 98]]] as [$total, $parts]) {
            $this->assertSame($total, array_sum(Cagnotte::repartir($total, $parts)), 'La somme des parts doit être exactement la cagnotte.');
        }
    }

    #[TestDox('Valeurs impossibles refusées')]
    public function test_refus(): void
    {
        $appels = [
            fn () => Cagnotte::apresRemises(-1, []),
            fn () => Cagnotte::apresRemises(1000, [120]),
            fn () => Cagnotte::apresRemises(1000, [10, -5]),
            fn () => Cagnotte::repartir(-100, [100]),
            fn () => Cagnotte::repartir(100, [50, 30]),
            fn () => Cagnotte::repartir(100, [60, 50, -10]),
            fn () => Cagnotte::repartir(100, []),
        ];
        foreach ($appels as $appel) {
            try {
                $appel();
                $this->fail('Un montant négatif, une remise hors de 0 à 100 ou des parts qui ne font pas 100 doivent lever une InvalidArgumentException.');
            } catch (InvalidArgumentException) {
                $this->addToAssertionCount(1);
            }
        }
    }
}
