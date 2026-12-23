<?php

declare(strict_types=1);

final class Calendrier
{
    /** Nombre de matchs d'un championnat, simple ou aller-retour. */
    public static function matchsChampionnat(int $equipes, bool $allerRetour): int
    {
        self::positif($equipes);
        // Chaque équipe affronte les autres : n(n − 1) rencontres vues de chaque côté.
        $vusDesDeuxCotes = $equipes * max($equipes - 1, 0);
        return $allerRetour ? $vusDesDeuxCotes : intdiv($vusDesDeuxCotes, 2);
    }

    /** Nombre total de matchs d'un tableau à élimination directe. */
    public static function matchsElimination(int $equipes): int
    {
        self::positif($equipes);
        // Chaque match élimine exactement une équipe, et toutes sauf une sont éliminées.
        return max($equipes - 1, 0);
    }

    /** Total des primes (centimes) : $premiere, puis $hausse de plus à chaque victoire. */
    public static function primesCumulees(int $premiere, int $hausse, int $victoires): int
    {
        self::positif($victoires);
        // Nombre de termes × (premier + dernier) / 2, avec dernier = premiere + (victoires − 1) × hausse.
        // Le produit est toujours pair : la division tombe juste.
        return intdiv($victoires * (2 * $premiere + ($victoires - 1) * $hausse), 2);
    }

    private static function positif(int $nombre): void
    {
        if ($nombre < 0) {
            throw new InvalidArgumentException('Un nombre d’équipes ou de victoires ne peut pas être négatif.');
        }
    }
}
