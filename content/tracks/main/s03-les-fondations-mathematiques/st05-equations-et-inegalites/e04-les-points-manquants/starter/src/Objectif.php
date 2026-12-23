<?php

declare(strict_types=1);

final class Objectif
{
    /** Victoires (3 points chacune) nécessaires pour atteindre $objectif, ou null si c'est impossible. */
    public static function victoiresNecessaires(int $points, int $objectif, int $matchsRestants): ?int
    {
        return null;
    }

    /**
     * Plus petit score du prochain match qui porte la moyenne de tous les matchs à au moins $moyenneVisee.
     *
     * @param list<int> $scores
     */
    public static function scoreDernierMatch(array $scores, int $moyenneVisee): int
    {
        return 0;
    }
}
