<?php

declare(strict_types=1);

final class Repartition
{
    /** Nombre de poules d'au plus $taille équipes pour placer $equipes équipes. */
    public static function poules(int $equipes, int $taille): int
    {
        self::verifier($equipes >= 0 && $taille >= 1);
        // Arrondi vers le haut, sans nombre à virgule.
        return intdiv($equipes + $taille - 1, $taille);
    }

    /** Nombre d'équipes de la dernière poule, les poules étant remplies dans l'ordre. */
    public static function derniere(int $equipes, int $taille): int
    {
        self::verifier($equipes >= 0 && $taille >= 1);
        if ($equipes === 0) {
            return 0;
        }
        $reste = $equipes % $taille;
        return $reste === 0 ? $taille : $reste;
    }

    /** Terrain (de 1 à $terrains) du match numéro $match (à partir de 1), à tour de rôle. */
    public static function terrain(int $match, int $terrains): int
    {
        self::verifier($match >= 1 && $terrains >= 1);
        return ($match - 1) % $terrains + 1;
    }

    private static function verifier(bool $valide): void
    {
        if (!$valide) {
            throw new InvalidArgumentException('Valeur impossible pour une répartition.');
        }
    }
}
