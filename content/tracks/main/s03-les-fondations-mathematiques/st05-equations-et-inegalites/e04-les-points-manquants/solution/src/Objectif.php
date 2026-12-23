<?php

declare(strict_types=1);

final class Objectif
{
    private const POINTS_PAR_VICTOIRE = 3;

    /** Victoires (3 points chacune) nécessaires pour atteindre $objectif, ou null si c'est impossible. */
    public static function victoiresNecessaires(int $points, int $objectif, int $matchsRestants): ?int
    {
        if ($points < 0 || $matchsRestants < 0) {
            throw new InvalidArgumentException('Des points ou des matchs ne peuvent pas être négatifs.');
        }
        $manque = $objectif - $points;
        if ($manque <= 0) {
            return 0;
        }
        $victoires = intdiv($manque + self::POINTS_PAR_VICTOIRE - 1, self::POINTS_PAR_VICTOIRE);
        return $victoires <= $matchsRestants ? $victoires : null;
    }

    /**
     * Plus petit score du prochain match qui porte la moyenne de tous les matchs à au moins $moyenneVisee.
     *
     * @param list<int> $scores
     */
    public static function scoreDernierMatch(array $scores, int $moyenneVisee): int
    {
        foreach ($scores as $score) {
            if ($score < 0) {
                throw new InvalidArgumentException('Un score ne peut pas être négatif.');
            }
        }
        // (somme + s) / (n + 1) ≥ moyenne  ⇔  s ≥ moyenne × (n + 1) − somme
        $necessaire = $moyenneVisee * (count($scores) + 1) - array_sum($scores);
        return max(0, $necessaire);
    }
}
