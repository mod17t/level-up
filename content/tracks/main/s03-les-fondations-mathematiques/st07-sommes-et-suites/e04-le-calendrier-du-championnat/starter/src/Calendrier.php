<?php

declare(strict_types=1);

final class Calendrier
{
    /** Nombre de matchs d'un championnat, simple ou aller-retour. */
    public static function matchsChampionnat(int $equipes, bool $allerRetour): int
    {
        return 0;
    }

    /** Nombre total de matchs d'un tableau à élimination directe. */
    public static function matchsElimination(int $equipes): int
    {
        return 0;
    }

    /** Total des primes (centimes) : $premiere, puis $hausse de plus à chaque victoire. */
    public static function primesCumulees(int $premiere, int $hausse, int $victoires): int
    {
        return 0;
    }
}
