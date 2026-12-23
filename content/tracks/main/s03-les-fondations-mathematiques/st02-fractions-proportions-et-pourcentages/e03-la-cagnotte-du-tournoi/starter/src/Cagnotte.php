<?php

declare(strict_types=1);

final class Cagnotte
{
    /**
     * Prix en centimes après des remises successives (pourcentages entiers), arrondi une fois au centime près.
     *
     * @param list<int> $remises
     */
    public static function apresRemises(int $prix, array $remises): int
    {
        return $prix;
    }

    /**
     * Partage de $total centimes selon des parts en pourcentage (somme 100). Restes à la première part.
     *
     * @param list<int> $parts
     * @return list<int>
     */
    public static function repartir(int $total, array $parts): array
    {
        return [];
    }
}
