<?php

declare(strict_types=1);

final class Tarif
{
    // Chaque palier : [premier joueur du palier moins un, prix atteint à ce point, prix par joueur dans le palier].
    private const PALIERS = [[50, 21000, 300], [10, 5000, 400], [0, 0, 500]];

    /** Prix en centimes pour $joueurs joueurs, selon la grille par paliers. */
    public static function prix(int $joueurs): int
    {
        self::positif($joueurs);
        foreach (self::PALIERS as [$debut, $base, $parJoueur]) {
            if ($joueurs > $debut || $debut === 0) {
                return $base + $parJoueur * ($joueurs - $debut);
            }
        }
        throw new LogicException('Grille incomplète.');
    }

    /** Plus grand nombre de joueurs dont le prix ne dépasse pas $budget centimes. */
    public static function joueursMax(int $budget): int
    {
        self::positif($budget);
        foreach (self::PALIERS as [$debut, $base, $parJoueur]) {
            if ($budget >= $base) {
                // base + parJoueur × (n − debut) ≤ budget  ⇔  n ≤ debut + (budget − base) / parJoueur
                return $debut + intdiv($budget - $base, $parJoueur);
            }
        }
        throw new LogicException('Grille incomplète.');
    }

    private static function positif(int $valeur): void
    {
        if ($valeur < 0) {
            throw new InvalidArgumentException('Une valeur négative n’a pas de sens ici.');
        }
    }
}
