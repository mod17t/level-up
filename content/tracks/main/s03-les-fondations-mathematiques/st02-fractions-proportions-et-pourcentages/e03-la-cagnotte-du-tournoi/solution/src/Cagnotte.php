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
        if ($prix < 0) {
            throw new InvalidArgumentException('Un prix ne peut pas être négatif.');
        }
        $facteur = 1.0;
        foreach ($remises as $remise) {
            if ($remise < 0 || $remise > 100) {
                throw new InvalidArgumentException('Une remise va de 0 à 100 %.');
            }
            $facteur *= (100 - $remise) / 100;
        }
        return (int) round($prix * $facteur);
    }

    /**
     * Partage de $total centimes selon des parts en pourcentage (somme 100). Restes à la première part.
     *
     * @param list<int> $parts
     * @return list<int>
     */
    public static function repartir(int $total, array $parts): array
    {
        if ($total < 0 || array_sum($parts) !== 100 || ($parts !== [] && min($parts) < 0)) {
            throw new InvalidArgumentException('Total négatif, part négative, ou parts dont la somme ne fait pas 100.');
        }
        $montants = [];
        foreach ($parts as $part) {
            $montants[] = intdiv($total * $part, 100);
        }
        $montants[0] += $total - array_sum($montants);
        return $montants;
    }
}
