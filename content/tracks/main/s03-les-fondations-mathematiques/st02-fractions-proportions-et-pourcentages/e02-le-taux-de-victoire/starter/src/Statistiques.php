<?php

declare(strict_types=1);

final class Statistiques
{
    /** Plus grand diviseur commun de |a| et |b| (algorithme d'Euclide). PGCD(0, 0) vaut 0. */
    public static function pgcd(int $a, int $b): int
    {
        $a = abs($a);
        $b = abs($b);
        while ($b !== 0) {
            [$a, $b] = [$b, $a % $b];
        }
        return $a;
    }

    /** @return array{0: int, 1: int} la fraction simplifiée, dénominateur positif */
    public static function simplifier(int $num, int $den): array
    {
        if ($den === 0) {
            throw new InvalidArgumentException('Une fraction ne peut pas avoir un dénominateur nul.');
        }
        // À compléter.
        return [$num, $den];
    }

    /** Part de $partie dans $total, en %, arrondie à un chiffre après la virgule ; 0.0 si le total est nul. */
    public static function pourcentage(int $partie, int $total): float
    {
        return 0.0;
    }

    /**
     * Moyenne de $valeurs pondérée par $poids, arrondie à deux chiffres après la virgule.
     *
     * @param list<int|float> $valeurs
     * @param list<int|float> $poids
     */
    public static function moyennePonderee(array $valeurs, array $poids): float
    {
        return 0.0;
    }
}
