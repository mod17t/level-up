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
        if ($num === 0) {
            return [0, 1];
        }
        if ($den < 0) {
            // Le signe passe au numérateur : -3/4 plutôt que 3/-4.
            [$num, $den] = [-$num, -$den];
        }
        $d = self::pgcd($num, $den);
        return [intdiv($num, $d), intdiv($den, $d)];
    }

    /** Part de $partie dans $total, en %, arrondie à un chiffre après la virgule ; 0.0 si le total est nul. */
    public static function pourcentage(int $partie, int $total): float
    {
        if ($total === 0) {
            return 0.0;
        }
        return round($partie * 100 / $total, 1);
    }

    /**
     * Moyenne de $valeurs pondérée par $poids, arrondie à deux chiffres après la virgule.
     *
     * @param list<int|float> $valeurs
     * @param list<int|float> $poids
     */
    public static function moyennePonderee(array $valeurs, array $poids): float
    {
        if (count($valeurs) !== count($poids)) {
            throw new InvalidArgumentException('Chaque valeur doit avoir son poids.');
        }
        $somme = 0;
        $totalPoids = 0;
        foreach ($valeurs as $i => $valeur) {
            $somme += $valeur * $poids[$i];
            $totalPoids += $poids[$i];
        }
        if ($totalPoids <= 0) {
            throw new InvalidArgumentException('La somme des poids doit être strictement positive.');
        }
        return round($somme / $totalPoids, 2);
    }
}
